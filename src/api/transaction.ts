import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { buildListQueryParams, type ListQueryParams } from '../lib/queryFilter'
import type { PaymentMethod, VaBank } from '../pages/kasir/types'
import { METHOD_NAMES, toTransaction, type ApiTransaction } from '../pages/riwayat-transaksi/types'

export const TRANSACTIONS_QUERY_KEY = ['transactions']

/** QRIS and virtual account requests wait for Midtrans, up to 10 seconds per step */
const PAYMENT_TIMEOUT_MS = 25_000

/** Midtrans asks not to check a payment more often than every 10 seconds */
const POLL_INTERVAL_MS = 10_000

/** Luma's own record is cheap to read, and Midtrans updates it as soon as the customer pays */
const SAVED_POLL_INTERVAL_MS = 2_000

type Response<T> = { status: string; message: string; data: T }

/** The QR made by Midtrans for a sale that is still pending */
export type QrisCode = { qr_url: string; expires_at: string }

/** The number to transfer to, for a sale that is still pending */
export type VaNumber = { bank: VaBank; va_number: string; biller_code: string | null; expires_at: string }

export type TransactionPayload = {
  company_id: string
  method: PaymentMethod
  /** Virtual account only */
  bank?: VaBank
  /** What the cashier sees; the API refuses the sale when its own total differs */
  total: number
  items: { product_id: string; quantity: number }[]
}

/** Tunai comes back paid; QRIS and virtual account come back pending, with the QR or the number to show */
export async function createTransaction({ method, ...payload }: TransactionPayload) {
  const { data } = await api.post<Response<{ transaction: ApiTransaction; qris?: QrisCode; va?: VaNumber }>>(
    '/transactions',
    { ...payload, payment_method: METHOD_NAMES[method] },
    { timeout: PAYMENT_TIMEOUT_MS },
  )
  return { transaction: toTransaction(data.data.transaction), qris: data.data.qris, va: data.data.va }
}

/** Matches a pending sale with Midtrans and gives the sale as it is now */
export async function checkPayment(id: string) {
  const { data } = await api.post<Response<ApiTransaction>>(`/transactions/${id}/check-payment`, undefined, { timeout: PAYMENT_TIMEOUT_MS })
  return toTransaction(data.data)
}

async function getTransaction(id: string) {
  const { data } = await api.get<Response<ApiTransaction>>(`/transactions/${id}`)
  return toTransaction(data.data)
}

/** Closes an unpaid QR or virtual account; the sale is still "paid" when the customer was just in time */
export async function cancelPayment(id: string) {
  const { data } = await api.post<Response<ApiTransaction>>(`/transactions/${id}/cancel-payment`, undefined, { timeout: PAYMENT_TIMEOUT_MS })
  return toTransaction(data.data)
}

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
  method?: PaymentMethod
  /** YYYY-MM-DD, sent together, 90 days at most */
  start_date?: string
  end_date?: string
}

type TransactionListResponse<T> = {
  /** Paid sales only. The figures follow every filter except the status */
  total_sales: number
  count_paid: number
  count_pending: number
  count_cancelled: number
  count_refunded: number
  data: T[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export async function getTransactions({ search, method, start_date, end_date, ...rest }: TransactionListQuery) {
  const params = {
    ...buildListQueryParams(rest),
    ...(search && { search }),
    ...(method && { payment_method: METHOD_NAMES[method] }),
    ...(start_date && end_date && { start_date, end_date }),
  }
  const { data } = await api.get<TransactionListResponse<ApiTransaction>>('/transactions', { params })
  return { ...data, data: data.data.map(toTransaction) }
}

export const transactionsOptions = (query: TransactionListQuery) =>
  queryOptions({ queryKey: [...TRANSACTIONS_QUERY_KEY, query], queryFn: () => getTransactions(query) })
