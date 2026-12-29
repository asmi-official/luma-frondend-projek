import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { UPLOAD_TIMEOUT_MS, type CustomerDelivery, type DeliveryOrder } from './deliveryOrder'
import type { ReturnDocument } from './returnOrder'
import { downloadPdf } from './downloadPdf'

export const SALES_ORDERS_QUERY_KEY = ['sales-orders']

/** New orders come in from the buyers' phones, so the list looks for them by itself */
const REFRESH_INTERVAL_MS = 30_000

/** waiting = the supplier has not answered yet; confirmed = accepted, not paid yet; paid = being made or sent in parts;
 * sent = the customer has signed for everything */
export type SalesOrderStatus = 'waiting' | 'confirmed' | 'paid' | 'sent' | 'rejected' | 'cancelled'

/** The steps of the supplier's list; history = sent, rejected or cancelled */
export type SalesOrderStage = 'waiting' | 'confirmed' | 'paid' | 'history'

export type SalesOrderItem = {
  id: string
  product_id: string
  product_name: string
  unit: string
  quantity: number
  price: string
  lead_time_days: number | null
}

/** What can be sent now. Only the supplier sees it */
export type AvailableStock = {
  /** For a product made to order: how many its materials are enough for. Null when the product was deleted */
  stock: number | null
  made_to_order: boolean
}

/** Every paid order shares the stock, and Kasir may still sell it, so what is short is counted over all of them */
export type SharedStock = AvailableStock & {
  /** How many the paid orders together still have to receive */
  outstanding: number
  /** Being produced, not in stock yet */
  in_production: number
}

/** Money of the customer that was seen in the bank account; together they can be less than the bill */
export type SalesOrderTransfer = { id: string; amount: string; proof_url: string; recorded_by: string; created_at: string }

/** A bulk order from the online shop, for one branch of the supplier */
export type SalesOrder = {
  id: string
  so_no: string
  status: SalesOrderStatus
  buyer_name: string
  contact_name: string
  contact_phone: string
  /** Null when the admin left it empty */
  address: string | null
  /** The buyer's own purchase order number */
  customer_po_no: string | null
  note: string | null
  total: string
  confirmed_at: string | null
  paid_at: string | null
  sent_at: string | null
  rejected_at: string | null
  /** Also why it was cancelled */
  reject_reason: string | null
  cancelled_at: string | null
  /** Photo or PDF of a bank transfer; refused when it has a reason */
  transfer_proof_url: string | null
  transfer_proof_at: string | null
  transfer_reject_reason: string | null
  /** The oldest first */
  transfers: SalesOrderTransfer[]
  /** Paid with Midtrans Sandbox, so it never touches the stock or the expenses */
  is_test: boolean
  /** What was transferred too much, or what was paid for an order that was called off */
  refund_due: string | null
  refund_proof_url: string | null
  refunded_at: string | null
  refunded_by: string | null
  invoice_sent_at: string | null
  invoice_error: string | null
  company_id: string
  company: { id: string; company_name: string } | null
  items: (SalesOrderItem & SharedStock)[]
  /** The newest first */
  deliveries: DeliveryOrder[]
  /** The newest first, the cancelled ones too */
  returns: OrderReturn[]
  created_at: string
}

/** A return of this order, as far as the order itself shows it */
export type OrderReturn = Pick<ReturnDocument, 'id' | 'return_no' | 'kind' | 'status' | 'resolution' | 'refund_amount' | 'finished_at' | 'created_at'> & {
  items: { sales_order_item_id: string; quantity: number }[]
}

/** What the customer sees of goods that will not be delivered */
export type CustomerReturn = Pick<OrderReturn, 'return_no' | 'status' | 'refund_amount' | 'items'>

/** The same order as its buyer gets it, without the stock and without the names and photos of the deliveries */
export type BuyerSalesOrder = Omit<SalesOrder, 'items' | 'deliveries' | 'returns' | 'transfers'> & { items: SalesOrderItem[]; deliveries: CustomerDelivery[]; returns: CustomerReturn[]; transfers: Pick<SalesOrderTransfer, 'id' | 'amount' | 'created_at'>[] }

export type SalesOrderList<Order = SalesOrder> = { data: Order[]; meta: { page: number; limit: number; total: number; total_pages: number } }

/** checking = a transfer proof waits for the supplier; a part of confirmed */
export type SalesOrderQuery = { status: SalesOrderStage | 'checking'; search?: string; company_id?: string; page: number; limit: number }

export const salesOrdersOptions = (query: SalesOrderQuery) =>
  queryOptions({
    queryKey: [...SALES_ORDERS_QUERY_KEY, query],
    queryFn: async () => (await api.get<SalesOrderList>('/sales-orders', { params: query })).data,
    refetchInterval: REFRESH_INTERVAL_MS,
  })

export const salesOrderDetailOptions = (id: string) =>
  queryOptions({
    queryKey: [...SALES_ORDERS_QUERY_KEY, 'detail', id],
    queryFn: async () => (await api.get<{ data: SalesOrder }>(`/sales-orders/${id}`)).data.data,
  })

export const confirmSalesOrder = async (id: string) => (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/confirm`)).data.data

export const rejectSalesOrder = async ({ id, reason }: { id: string; reason: string }) =>
  (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/reject`, { reason })).data.data

/** What is in the bank account. The order is paid once that covers the bill; until then the rest is billed */
export const acceptTransfer = async ({ id, amount }: { id: string; amount: number }) => (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/transfer/accept`, { amount })).data.data

const sendProof = async (id: string, step: string, fields: { reason?: string; proof?: File }) => {
  const form = new FormData()
  if (fields.reason) form.append('reason', fields.reason)
  if (fields.proof) form.append('proof', fields.proof)
  return (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/${step}`, form, { timeout: UPLOAD_TIMEOUT_MS })).data.data
}

/** The supplier sent back what was transferred too much */
export const refundExcess = ({ id, proof }: { id: string; proof: File }) => sendProof(id, 'transfer/refund', { proof })

export const refuseTransfer = async ({ id, reason }: { id: string; reason: string }) =>
  (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/transfer/reject`, { reason })).data.data

/** Only while it is not paid yet; what was transferred so far has to be back at the customer */
export const cancelSalesOrder = ({ id, ...fields }: { id: string; reason: string; proof?: File }) => sendProof(id, 'cancel', fields)

export const resendSalesInvoice = async (id: string) => (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/invoice`)).data.data

export const downloadInvoice = async ({ id, so_no }: Pick<SalesOrder, 'id' | 'so_no'>) => downloadPdf(`/sales-orders/${id}/invoice`, `Invoice-${so_no}`)

export type SalesOrderForm = { customer_name: string; customer_phone: string; address: string; customer_po_no: string; note: string }

export type CreateSalesOrderPayload = SalesOrderForm & {
  company_id: string
  items: { product_id: string; quantity: number }[]
  /** What the admin sees; the API refuses the order when its own total differs */
  total: number
}

/** An order the admin types in for a customer; it needs no answer, so it waits for its payment right away */
export const createSalesOrder = async (payload: CreateSalesOrderPayload) => (await api.post<{ data: SalesOrder }>('/sales-orders', payload)).data.data
