import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { UPLOAD_TIMEOUT_MS, type CustomerDelivery, type DeliveryOrder } from './deliveryOrder'
import type { WaitingShare } from './bonusShare'
import type { Bill, PaymentTerms, PaymentTermsPayload } from './paymentTerms'
import type { ReturnDocument } from './returnOrder'
import { downloadPdf } from './downloadPdf'
import type { OrderItemPayload } from './shop'
import type { PromoUsage, TradePromo } from './tradePromo'
import type { Pack } from '../utils/pack'

export const SALES_ORDERS_QUERY_KEY = ['sales-orders']

/** New orders come in from the buyers' phones, so the list looks for them by itself */
const REFRESH_INTERVAL_MS = 30_000

/** waiting = the supplier has not answered yet; confirmed = accepted, waits for its payment or for the customer to agree;
 * paid = being made or sent in parts, which with DP and Tempo starts before `paid_at`;
 * sent = the customer has signed for everything */
export type SalesOrderStatus = 'waiting' | 'confirmed' | 'paid' | 'sent' | 'rejected' | 'cancelled'

/** The steps of the supplier's list; history = sent, rejected or cancelled */
export type SalesOrderStage = 'waiting' | 'confirmed' | 'paid' | 'history'

/** The amounts and the price are per `unit`, also when it was bought per karton */
export type SalesOrderItem = Pack & {
  id: string
  /** Null for free goods that are not a product */
  product_id: string | null
  product_name: string
  unit: string
  quantity: number
  /** What is paid, with a promo already taken off */
  price: string
  /** Before the promo; null without one */
  normal_price: string | null
  /** Free because of a promo */
  is_bonus: boolean
  lead_time_days: number | null
}

/** What can be sent now. Only the supplier sees it */
export type AvailableStock = {
  /** For a product made to order: how many its materials are enough for. Null when the product was deleted, or the stock of these free goods is not kept */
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
export type SalesOrderTransfer = { id: string; amount: string; /** Null when it came through Midtrans */ proof_url: string | null; recorded_by: string; created_at: string }

/** The promo an order used, and what part of it the promo pays */
export type OrderPromo = Pick<TradePromo, 'id' | 'promo_no' | 'name' | 'form' | 'funded_by' | 'supplier_name'> &
  Pick<PromoUsage, 'given_amount' | 'covered_amount' | 'given_quantity' | 'covered_quantity' | 'debit_note_id'>

/** A bulk order from the online shop, for one branch of the supplier */
export type SalesOrder = PaymentTerms & {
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
  /** Shared from the bonus of a supplier, and already off the total */
  discount_amount: string
  confirmed_at: string | null
  /** All the money is in, which is also when it counts as a sale */
  paid_at: string | null
  /** The work may begin: paid in full, the deposit is in, or the customer agreed to Tempo */
  started_at: string | null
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
  /** When false, a customer who calls it off loses the deposit */
  deposit_refundable: boolean
  /** The customer agreed to DP or Tempo */
  approved_at: string | null
  approved_by: string | null
  /** What the customer wants different, until they agree */
  change_request: string | null
  change_requested_at: string | null
  /** Taken off the bill by returns */
  credit_amount: string
  bill: Bill & { transferred: number }
  /** Another bill of this customer that is overdue, so nothing can be sent yet */
  hold: { id: string; so_no: string; due_date: string; remaining: number } | null
  ship_override_by: string | null
  ship_override_at: string | null
  ship_override_reason: string | null
  /** YYYY-MM-DD, the last reminder about the due date */
  last_reminded_on: string | null
  due_history: { from: string; to: string; reason: string; by: string; at: string }[]
  /** Kept from a customer who called it off or never paid; not a sale */
  deposit_forfeited: string | null
  cancelled_side: CancelledSide | null
  written_off_at: string | null
  written_off_by: string | null
  written_off_reason: string | null
  invoice_sent_at: string | null
  invoice_error: string | null
  company_id: string
  company: { id: string; company_name: string } | null
  items: (SalesOrderItem & SharedStock)[]
  promo: OrderPromo | null
  /** Which purchase orders its free goods and discount came from */
  bonus_shares: WaitingShare[]
  /** The customer's balance from earlier credit notes, already taken off the total */
  balance_amount: string
  /** Credit notes the customer agreed to; bill_amount is what came off this bill */
  credit_notes: { id: string; note_no: string; reason: string; amount: number; bill_amount: number }[]
  balance_uses: { id: string; amount: number; note_no: string; credit_note_id: string }[]
  /** The newest first */
  deliveries: DeliveryOrder[]
  /** The newest first, the cancelled ones too */
  returns: OrderReturn[]
  created_at: string
}

export type CancelledSide = 'customer' | 'seller'

/** A return of this order, as far as the order itself shows it */
export type OrderReturn = Pick<ReturnDocument, 'id' | 'return_no' | 'kind' | 'status' | 'resolution' | 'refund_amount' | 'offset_amount' | 'finished_at' | 'created_at'> & {
  items: { sales_order_item_id: string; quantity: number }[]
}

/** What the customer sees of goods that will not be delivered */
export type CustomerReturn = Pick<OrderReturn, 'return_no' | 'status' | 'refund_amount' | 'offset_amount' | 'items'>

/** Only for the supplier */
type SellerNotes = 'promo' | 'bonus_shares' | 'hold' | 'due_history' | 'last_reminded_on' | `ship_override_${string}` | `written_off_${string}`

/** The same order as its buyer gets it, without the stock and without the names and photos of the deliveries */
export type BuyerSalesOrder = Omit<SalesOrder, 'items' | 'deliveries' | 'returns' | 'transfers' | SellerNotes> & { items: SalesOrderItem[]; deliveries: CustomerDelivery[]; returns: CustomerReturn[]; transfers: Pick<SalesOrderTransfer, 'id' | 'amount' | 'created_at'>[] }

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

type TermsChange = PaymentTermsPayload & { id: string }

/** What was kept for the customer and goes along with this order */
type WithShares = { bonus_share_ids?: string[] }

/** The terms go to the customer with the invoice */
export const confirmSalesOrder = async ({ id, ...terms }: TermsChange & WithShares) => (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/confirm`, terms)).data.data

/** Only while no money came in; the customer has to agree again */
export const changePaymentTerms = async ({ id, ...terms }: TermsChange) => (await api.put<{ data: SalesOrder }>(`/sales-orders/${id}/payment-terms`, terms)).data.data

/** Owner only: send it although another bill of the customer is overdue */
export const allowShipping = async ({ id, reason }: { id: string; reason: string }) =>
  (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/allow-shipping`, { reason })).data.data

/** Owner only. The customer hears the new date */
export const extendDueDate = async ({ id, ...payload }: { id: string; due_date: string; reason: string }) =>
  (await api.put<{ data: SalesOrder }>(`/sales-orders/${id}/due-date`, payload)).data.data

/** Owner only: the money will never come, so it never becomes a sale */
export const writeOffBill = async ({ id, reason }: { id: string; reason: string }) =>
  (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/write-off`, { reason })).data.data

export const rejectSalesOrder = async ({ id, reason }: { id: string; reason: string }) =>
  (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/reject`, { reason })).data.data

/** What is in the bank account. The order is paid once that covers the bill; until then the rest is billed */
export const acceptTransfer = async ({ id, amount }: { id: string; amount: number }) => (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/transfer/accept`, { amount })).data.data

const sendProof = async (id: string, step: string, fields: { reason?: string; cancelled_by?: CancelledSide; proof?: File }) => {
  const form = new FormData()
  if (fields.cancelled_by) form.append('cancelled_by', fields.cancelled_by)
  if (fields.reason) form.append('reason', fields.reason)
  if (fields.proof) form.append('proof', fields.proof)
  return (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/${step}`, form, { timeout: UPLOAD_TIMEOUT_MS })).data.data
}

/** The supplier sent back what was transferred too much */
export const refundExcess = ({ id, proof }: { id: string; proof: File }) => sendProof(id, 'transfer/refund', { proof })

export const refuseTransfer = async ({ id, reason }: { id: string; reason: string }) =>
  (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/transfer/reject`, { reason })).data.data

/** Only while it is not paid in full and nothing was sent; money that came in has to be back at the customer, except a forfeited deposit */
export const cancelSalesOrder = ({ id, ...fields }: { id: string; reason: string; cancelled_by?: CancelledSide; proof?: File }) => sendProof(id, 'cancel', fields)

/** Also the reminder of an unpaid bill */
export const resendSalesInvoice = async (id: string) => (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/invoice`)).data.data

export const downloadInvoice = async ({ id, so_no }: Pick<SalesOrder, 'id' | 'so_no'>) => downloadPdf(`/sales-orders/${id}/invoice`, `Invoice-${so_no}`)

export type SalesOrderForm = { customer_name: string; customer_phone: string; address: string; customer_po_no: string; note: string }

export type CreateSalesOrderPayload = SalesOrderForm & PaymentTermsPayload & WithShares & {
  company_id: string
  items: OrderItemPayload[]
  /** What the admin sees before the kept discount; the API refuses the order when its own total differs */
  total: number
  trade_promo_id?: string
  /** With a limit that is too short: only what is left of it, or the business pays the rest itself (Owner only) */
  over_limit?: 'limit' | 'self'
}

/** An order the admin types in for a customer; it needs no answer, so it waits for its payment right away */
export const createSalesOrder = async (payload: CreateSalesOrderPayload) => (await api.post<{ data: SalesOrder }>('/sales-orders', payload)).data.data
