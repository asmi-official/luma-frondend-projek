import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { buildListQueryParams, type ListQueryParams } from '../lib/queryFilter'
import type { KasirPaymentMethod } from '../pages/kasir/types'
import type { ReturnOrder } from './returnOrder'
import { METHOD_NAMES, toTransaction, type ApiTransaction } from '../pages/riwayat-transaksi/types'

export const TRANSACTIONS_QUERY_KEY = ['transactions']

/** QRIS requests wait for Midtrans, up to 10 seconds per step */
const PAYMENT_TIMEOUT_MS = 25_000

/** Midtrans asks not to check a payment more often than every 10 seconds */
const POLL_INTERVAL_MS = 10_000

/** Luma's own record is cheap to read, and Midtrans updates it as soon as the customer pays */
const SAVED_POLL_INTERVAL_MS = 2_000

export type RefundedReturn = Pick<ReturnOrder, 'id' | 'return_no' | 'refund_amount' | 'refund_proof_url' | 'finished_at' | 'items'>

type Response<T> = { status: string; message: string; data: T }

/** The QR made by Midtrans for a sale that is still pending */
export type QrisCode = { qr_url: string; expires_at: string }

export type TransactionPayload = {
  company_id: string
  method: KasirPaymentMethod
  /** What the cashier sees; the API refuses the sale when its own total differs */
  total: number
  /** Tunai only; null = exact money */
  cash_received: number | null
  /** The cashier's open shift, so the sale counts in its cash report */
  shift_id: string
  items: { product_id: string; quantity: number }[]
}

/** Tunai comes back paid; QRIS comes back pending, with the QR to show */
export async function createTransaction({ method, ...payload }: TransactionPayload) {
  const { data } = await api.post<Response<{ transaction: ApiTransaction; qris?: QrisCode }>>(
    '/transactions',
    { ...payload, payment_method: METHOD_NAMES[method] },
    { timeout: PAYMENT_TIMEOUT_MS },
  )
  return { transaction: toTransaction(data.data.transaction), qris: data.data.qris }
}

/** Matches a pending QRIS sale with Midtrans and gives the sale as it is now */
export async function checkPayment(id: string) {
  const { data } = await api.post<Response<ApiTransaction>>(`/transactions/${id}/check-payment`, undefined, { timeout: PAYMENT_TIMEOUT_MS })
  return toTransaction(data.data)
}

async function getTransaction(id: string) {
  const { data } = await api.get<Response<ApiTransaction>>(`/transactions/${id}`)
  return toTransaction(data.data)
}

/** Closes an unpaid QR; the sale is still "paid" when the customer was just in time */
export async function cancelPayment(id: string) {
  const { data } = await api.post<Response<ApiTransaction>>(`/transactions/${id}/cancel-payment`, undefined, { timeout: PAYMENT_TIMEOUT_MS })
  return toTransaction(data.data)
}

/** Cancels a paid sale: the stock comes back and the sale no longer counts. The money is given back by hand.
 * `is_sellable` false = the goods came back broken or used, so they stay out of the stock.
 * `is_made` is only asked for products made to order: their materials come back when they were not made yet */
export async function refundTransaction({ id, ...body }: { id: string; reason: string; is_made?: boolean; is_sellable?: boolean }) {
  const { data } = await api.post<Response<ApiTransaction>>(`/transactions/${id}/refund`, body)
  return toTransaction(data.data)
}

/** Sends the PDF receipt to the buyer's WhatsApp; WhatsApp needs a moment to take the file */
export const sendReceipt = ({ id, phone }: { id: string; phone: string }) =>
  api.post(`/transactions/${id}/receipt`, { phone }, { timeout: PAYMENT_TIMEOUT_MS })

/** One sale for its detail drawer; refreshed together with the lists */
export const transactionDetailOptions = (id: string) =>
  queryOptions({ queryKey: [...TRANSACTIONS_QUERY_KEY, 'detail', id], queryFn: () => getTransaction(id) })

export type UsedMaterial = { name: string; unit: string; quantity: number; /** Left in Inventory now */ remaining: number }

/** What the products made to order of one sale took from Inventory; only for who may open that menu */
export const usedMaterialsOptions = (id: string) =>
  queryOptions({
    queryKey: [...TRANSACTIONS_QUERY_KEY, 'materials', id],
    queryFn: async () => (await api.get<Response<UsedMaterial[]>>(`/transactions/${id}/materials`)).data.data,
  })

/** Returns that gave money of this sale back */
export const transactionReturnsOptions = (id: string) =>
  queryOptions({
    queryKey: [...TRANSACTIONS_QUERY_KEY, 'returns', id],
    queryFn: async () => (await api.get<Response<{ returns: RefundedReturn[] }>>(`/transactions/${id}`)).data.data.returns,
  })

/** The sale as Luma has it, without asking Midtrans */
export const savedTransactionOptions = (id: string) =>
  queryOptions({
    queryKey: ['transaction-saved', id],
    queryFn: () => getTransaction(id),
    refetchInterval: ({ state }) => (state.data && state.data.status !== 'pending' ? false : SAVED_POLL_INTERVAL_MS),
    refetchIntervalInBackground: true,
  })

/** Asks Midtrans, in case its message to Luma did not arrive */
export const paymentStatusOptions = (id: string) =>
  queryOptions({
    queryKey: ['transaction-payment', id],
    queryFn: () => checkPayment(id),
    refetchInterval: ({ state }) => (state.data && state.data.status !== 'pending' ? false : POLL_INTERVAL_MS),
    // The cashier may switch to another app while the customer pays
    refetchIntervalInBackground: true,
  })

export type TransactionListQuery = ListQueryParams<'status' | 'company_id' | 'created_at'> & {
  /** Transaction number, product or cashier */
  search?: string
  /** Name in the payment method master, e.g. TUNAI */
  payment_method?: string
  /** YYYY-MM-DD, sent together, 90 days at most */
  start_date?: string
  end_date?: string
}

type TransactionListResponse<T> = {
  /** Paid sales only. The figures follow every filter except the status */
  total_sales: number
  /** Money given back through Return in the same days; 0 with a filter that returns do not have */
  total_returned: number
  count_paid: number
  count_pending: number
  count_cancelled: number
  count_refunded: number
  data: T[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export async function getTransactions({ search, payment_method, start_date, end_date, ...rest }: TransactionListQuery) {
  const params = {
    ...buildListQueryParams(rest),
    ...(search && { search }),
    ...(payment_method && { payment_method }),
    ...(start_date && end_date && { start_date, end_date }),
  }
  const { data } = await api.get<TransactionListResponse<ApiTransaction>>('/transactions', { params })
  return { ...data, data: data.data.map(toTransaction) }
}

export const transactionsOptions = (query: TransactionListQuery) =>
  queryOptions({ queryKey: [...TRANSACTIONS_QUERY_KEY, query], queryFn: () => getTransactions(query) })
