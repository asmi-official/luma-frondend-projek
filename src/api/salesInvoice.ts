import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import type { VaBank } from '../pages/kasir/types'
import type { CustomerPaymentMethod } from './customerMenu'
import type { CustomerOrder, Ewallet } from './customerOrder'
import type { CustomerDelivery } from './deliveryOrder'
import { downloadPdf } from './downloadPdf'
import type { CustomerReturn, SalesOrderStatus } from './salesOrder'

/** Paying waits for Midtrans, up to 10 seconds */
const PAY_TIMEOUT_MS = 25_000
const UPLOAD_TIMEOUT_MS = 60_000
/** While Midtrans or the supplier may still answer */
const POLL_INTERVAL_MS = 5_000

export type BankAccount = { bank_name: string; account_no: string; account_name: string }

/** The bill of a Sales Order, as the customer sees it */
export type SalesInvoice = {
  id: string
  so_no: string
  status: SalesOrderStatus
  created_at: string
  paid_at: string | null
  sent_at: string | null
  /** Why it was rejected or cancelled */
  reason: string | null
  customer_po_no: string | null
  /** The phone number is partly hidden, because the link can be passed on */
  customer: { name: string; phone: string }
  branch: { id: string; name: string; address: string | null }
  items: { id: string; product_name: string; unit: string; quantity: number; price: string; lead_time_days: number | null }[]
  deliveries: CustomerDelivery[]
  returns: CustomerReturn[]
  total: string
  /** What the supplier received so far by bank transfer */
  transferred: number
  /** What still has to be paid */
  remaining: number
  /** Transferred too much, or for an order that was called off */
  refund: { amount: string; refunded_at: string | null } | null
  /** What can take this amount; empty lists when the business has not connected Midtrans */
  options: { methods: CustomerPaymentMethod[]; banks: VaBank[]; ewallets: Ewallet[]; transfer: BankAccount | null }
  /** The running Midtrans payment, or how the order was paid */
  payment: (CustomerOrder['payment'] & { is_test: boolean }) | null
  /** The last transfer proof; a reject_reason means the supplier asks for another one */
  transfer: { sent_at: string; reject_reason: string | null } | null
}

export type PayInvoicePayload = { payment_method: CustomerPaymentMethod; bank?: VaBank; ewallet?: Ewallet; phone?: string }

type Response = { data: SalesInvoice }
const invoiceKey = (id: string) => ['sales-invoice', id]

export const isInvoiceMissing = (error: unknown) => isAxiosError(error) && error.response?.status === 404

export function useSalesInvoice(id: string) {
  return useQuery({
    queryKey: invoiceKey(id),
    queryFn: async () => (await api.get<Response>(`/sales-invoices/${id}`)).data.data,
    retry: (failures, error) => !isInvoiceMissing(error) && failures < 2,
    refetchInterval: ({ state }) => (state.data?.status === 'confirmed' && (state.data.payment || state.data.transfer) ? POLL_INTERVAL_MS : false),
  })
}

export const downloadBill = async ({ id, so_no }: Pick<SalesInvoice, 'id' | 'so_no'>) => downloadPdf(`/sales-invoices/${id}/pdf`, `Invoice-${so_no}`)

/** Both answers are the latest invoice, so the page follows without loading it again */
function useInvoiceAction<T>(id: string, send: (payload: T) => Promise<SalesInvoice>) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: send, onSuccess: (invoice) => queryClient.setQueryData(invoiceKey(id), invoice) })
}

export const usePayInvoice = (id: string) =>
  useInvoiceAction(id, async (payload: PayInvoicePayload) => (await api.post<Response>(`/sales-invoices/${id}/pay`, payload, { timeout: PAY_TIMEOUT_MS })).data.data)

export const useSendTransferProof = (id: string) =>
  useInvoiceAction(id, async (file: File) => {
    const form = new FormData()
    form.append('proof', file)
    return (await api.post<Response>(`/sales-invoices/${id}/transfer-proof`, form, { timeout: UPLOAD_TIMEOUT_MS })).data.data
  })
