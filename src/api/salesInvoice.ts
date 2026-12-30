import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import type { VaBank } from '../pages/kasir/types'
import type { CustomerPaymentMethod } from './customerMenu'
import type { CustomerOrder, Ewallet } from './customerOrder'
import type { CustomerDelivery } from './deliveryOrder'
import { downloadPdf } from './downloadPdf'
import type { Bill, PaymentTerms } from './paymentTerms'
import type { CustomerReturn, SalesOrderItem, SalesOrderStatus } from './salesOrder'

/** Paying waits for Midtrans, up to 10 seconds */
const PAY_TIMEOUT_MS = 25_000
const UPLOAD_TIMEOUT_MS = 60_000
/** While Midtrans or the supplier may still answer */
const POLL_INTERVAL_MS = 5_000

export type BankAccount = { bank_name: string; account_no: string; account_name: string }

/** The bill of a Sales Order, as the customer sees it */
export type SalesInvoice = Bill & {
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
  items: Omit<SalesOrderItem, 'product_id'>[]
  deliveries: CustomerDelivery[]
  returns: CustomerReturn[]
  total: string
  /** Already off the total, next to what a promo took off */
  discount_amount: string
  /** What the supplier received so far by bank transfer */
  transferred: number
  /** Taken off the bill by returns */
  credit_amount: string
  /** Credit notes the customer agreed to that took money off this bill */
  credit_notes?: { note_no: string; reason: string; bill_amount: number }[]
  /** The customer's balance from earlier credit notes, already off the total */
  balance_amount?: string
  terms: PaymentTerms & {
    deposit_refundable: boolean
    /** Sent back when agreeing, so nobody agrees to terms that just changed */
    key: string
    needs_approval: boolean
    approved_at: string | null
    approved_by: string | null
    change_request: string | null
  }
  started_at: string | null
  /** The seller no longer asks for the money */
  is_closed: boolean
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
    refetchInterval: ({ state }) => (state.data && state.data.remaining > 0 && (state.data.payment || state.data.transfer) ? POLL_INTERVAL_MS : false),
  })
}

export const downloadBill = async ({ id, so_no }: Pick<SalesInvoice, 'id' | 'so_no'>) => downloadPdf(`/sales-invoices/${id}/pdf`, `Invoice-${so_no}`)

/** Both answers are the latest invoice, so the page follows without loading it again */
function useInvoiceAction<T>(id: string, send: (payload: T) => Promise<SalesInvoice>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess: (invoice) => queryClient.setQueryData(invoiceKey(id), invoice),
    // Refused because the seller or the bank was faster: show how it stands now
    onError: () => void queryClient.invalidateQueries({ queryKey: invoiceKey(id) }),
  })
}

export const usePayInvoice = (id: string) =>
  useInvoiceAction(id, async (payload: PayInvoicePayload) => (await api.post<Response>(`/sales-invoices/${id}/pay`, payload, { timeout: PAY_TIMEOUT_MS })).data.data)

export const useSendTransferProof = (id: string) =>
  useInvoiceAction(id, async (file: File) => {
    const form = new FormData()
    form.append('proof', file)
    return (await api.post<Response>(`/sales-invoices/${id}/transfer-proof`, form, { timeout: UPLOAD_TIMEOUT_MS })).data.data
  })

/** The customer agrees to DP or Tempo; without money that has to come first, the work starts right away */
export const useApproveTerms = (id: string) =>
  useInvoiceAction(id, async (payload: { name: string; terms_key: string }) => (await api.post<Response>(`/sales-invoices/${id}/approve`, payload)).data.data)

export const useRequestTermsChange = (id: string) =>
  useInvoiceAction(id, async (change: string) => (await api.post<Response>(`/sales-invoices/${id}/change-request`, { change })).data.data)
