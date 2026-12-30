import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { UPLOAD_TIMEOUT_MS } from './deliveryOrder'
import { downloadPdf } from './downloadPdf'
import type { Bill, PaymentTerms, PaymentTermsPayload } from './paymentTerms'
import type { AgreedPrice } from './supplierAgreement'
import type { Pack } from '../utils/pack'
import type { PurchaseBonus } from './bonusShare'

export const PURCHASE_ORDERS_QUERY_KEY = ['purchase-orders']

/** How far the goods are; the payment is separate, because it can come before or after them */
export type PurchaseOrderStatus = 'ordered' | 'partial' | 'received' | 'cancelled'

/** running = goods or payment still open */
export type PurchaseOrderStage = 'running' | 'history'

/** Amounts and price per `unit`, also when it was bought per karton */
export type PurchaseOrderItem = Pack & { id: string; name: string; unit: string; quantity: number; price: number; /** Free, promised by the supplier */ is_bonus: boolean; received: number }

/** One arrival of goods, with the photo of the supplier's own delivery note */
export type PurchaseReceipt = {
  id: string
  /** Set when these goods replace damaged ones, outside what was ordered */
  return_order_id: string | null
  photo_url: string
  /** Of the goods that were refused */
  reject_photo_url: string | null
  received_by: string
  recorded_by: string
  created_at: string
  items: {
    purchase_order_item_id: string
    /** Good goods that count for the order */
    quantity: number
    rejected_quantity: number
    reject_reason: string | null
    /** More than was ordered: free and in stock, or taken back by the supplier */
    bonus_quantity: number
    excess_quantity: number
  }[]
}

export type PurchasePaymentKind = 'full' | 'deposit' | 'final'

/** waiting = the supplier has not answered, denied = they say the money is not there */
export type PurchasePaymentState = 'waiting' | 'received' | 'denied' | 'cancelled'

/** One transfer to the supplier, with their answer to it */
export type PurchasePayment = {
  id: string
  kind: PurchasePaymentKind
  state: PurchasePaymentState
  amount: number
  /** YYYY-MM-DD */
  paid_date: string
  proof_url: string
  recorded_by: string
  created_at: string
  /** Null while it never reached the supplier's WhatsApp */
  sent_at: string | null
  /** Three days after it was first sent; without an answer it then counts as received. Null once the supplier denied it */
  auto_confirm_at: string | null
  /** Received because nobody answered, not because the supplier said so */
  is_auto_confirmed: boolean
  received_at: string | null
  received_by: string | null
  denied_at: string | null
  denied_by: string | null
  denied_note: string | null
  cancelled_at: string | null
  cancelled_by: string | null
  cancel_reason: string | null
}

/** An order to a supplier. The supplier's data is as it was when the order was issued */
export type PurchaseOrder = PaymentTerms & Bill & {
  id: string
  po_no: string
  status: PurchaseOrderStatus
  supplier_id: string
  supplier_name: string
  supplier_contact: string
  supplier_phone: string
  supplier_address: string
  bank_name: string
  bank_account_no: string
  bank_account_name: string
  delivery_address: string
  /** YYYY-MM-DD */
  needed_date: string
  note: string | null
  total: number
  /** What the supplier took off; the total is already without it */
  discount_amount: string
  /** Null when the supplier gave nothing for free */
  bonus: PurchaseBonus | null
  /** The names as they were at that step */
  issued_by: string
  /** Null while the PDF never reached the supplier's WhatsApp */
  sent_at: string | null
  /** The supplier agreed, which makes it official. Goods can arrive without it */
  approved_at: string | null
  approved_by: string | null
  /** The supplier's last wish, over once they agree */
  change_requested_at: string | null
  change_requested_by: string | null
  change_request: string | null
  paid_at: string | null
  paid_by: string | null
  paid_amount: number | null
  received_at: string | null
  /** Set when the supplier does not send the rest */
  closed_at: string | null
  closed_by: string | null
  close_reason: string | null
  cancelled_at: string | null
  cancelled_by: string | null
  cancel_reason: string | null
  created_at: string
  items: PurchaseOrderItem[]
  /** The oldest first */
  receipts: PurchaseReceipt[]
  /** What it became in Pengeluaran: the payment, and money that came back as a negative total */
  expenses: { id: string; purchase_number: string; purchase_date: string; total_amount: string; note: string | null; attachment_url: string | null }[]
  /** The oldest first, the cancelled ones included */
  payments: PurchasePayment[]
  company: { id: string; company_name: string } | null
  /** Taken off the bill by returns and by claims the supplier settled this way */
  credit_amount: string
  /** What the supplier got so far */
  paid: number
  received_value: number
}

type Paged<T> = { data: T[]; meta: { page: number; limit: number; total: number; total_pages: number } }

export type PurchaseOrderQuery = { stage: PurchaseOrderStage; status?: PurchaseOrderStatus; search?: string; company_id?: string; page: number; limit: number }

export const purchaseOrdersOptions = (query: PurchaseOrderQuery) =>
  queryOptions({
    queryKey: [...PURCHASE_ORDERS_QUERY_KEY, query],
    queryFn: async () => (await api.get<Paged<PurchaseOrder>>('/purchase-orders', { params: query })).data,
  })

export const purchaseOrderDetailOptions = (id: string) =>
  queryOptions({
    queryKey: [...PURCHASE_ORDERS_QUERY_KEY, 'detail', id],
    queryFn: async () => (await api.get<{ data: PurchaseOrder }>(`/purchase-orders/${id}`)).data.data,
  })

/** Something the branch bought before; its unit and products are already known in Inventory */
export type Material = Pack & { name: string; unit_id: string; unit: string; /** Per `unit` */ last_price: number | null }

export const materialsOptions = (query: { company_id: string; search?: string }) =>
  queryOptions({
    queryKey: [...PURCHASE_ORDERS_QUERY_KEY, 'materials', query],
    queryFn: async () => (await api.get<{ data: Material[] }>('/purchase-orders/materials', { params: query })).data.data,
  })

/** What the supplier agreed these products cost today, one row per product */
export const agreedPricesOptions = (query: { company_id: string; supplier_id: string }) =>
  queryOptions({
    queryKey: [...PURCHASE_ORDERS_QUERY_KEY, 'agreed-prices', query],
    queryFn: async () => (await api.get<{ data: AgreedPrice[] }>('/purchase-orders/agreed-prices', { params: query })).data.data,
  })

/** The unit and the products are only sent for something that was never bought before */
export type PurchaseOrderLinePayload = {
  name: string
  /** Per karton when the pack is filled in, and so is the price */
  quantity: number
  /** Left out for a bonus */
  price?: number
  is_bonus?: boolean
  pack_unit?: string
  pack_size?: number
  unit_id?: string
  products?: { product_id: string; quantity: number; unit_id: string }[]
}

export type CreatePurchaseOrderPayload = PaymentTermsPayload & { company_id: string; supplier_id: string; needed_date: string; note: string; items: PurchaseOrderLinePayload[]; discount_amount: number }

type OrderResponse = { data: PurchaseOrder }

/** Issued at once: it is locked, and its PDF goes to the supplier's WhatsApp */
export const createPurchaseOrder = async (payload: CreatePurchaseOrderPayload) => (await api.post<OrderResponse>('/purchase-orders', payload)).data.data

export const downloadPurchaseOrder = async ({ id, po_no }: Pick<PurchaseOrder, 'id' | 'po_no'>) => downloadPdf(`/purchase-orders/${id}/note`, `Purchase-Order-${po_no}`)

export const resendPurchaseOrder = async (id: string) => (await api.post<OrderResponse>(`/purchase-orders/${id}/note/send`)).data.data

/** Files travel as multipart form data; what is not filled in is left out */
export const toForm = (fields: Record<string, string | File | undefined>) => {
  const form = new FormData()
  Object.entries(fields).forEach(([name, value]) => value !== undefined && form.append(name, value))
  return form
}

const sendForm = async (id: string, step: string, fields: Record<string, string | File | undefined>) =>
  (await api.post<OrderResponse>(`/purchase-orders/${id}/${step}`, toForm(fields), { timeout: UPLOAD_TIMEOUT_MS })).data.data

/** `quantity` is everything that arrived, the refused ones included */
export type ArrivalPayload = {
  id: string
  items: { item_id: string; quantity: number; rejected?: number; reject_reason?: string; extra?: 'return' | 'bonus' }[]
  received_by: string
  photo: File
  reject_photo?: File
}

/** The stock goes up by the good goods */
export const receiveGoods = ({ id, items, ...fields }: ArrivalPayload) => sendForm(id, 'receipts', { ...fields, items: JSON.stringify(items) })

/** By hand, as the schedule says: in full, the deposit, or the rest. `amount` is what was on the screen, so a bill that just changed is refused. Luma keeps the proof, records it in Pengeluaran, and sends it to the supplier to check */
export const payPurchaseOrder = ({ id, amount, ...fields }: { id: string; amount: number; paid_date: string; proof: File }) => sendForm(id, 'payment', { ...fields, amount: String(amount) })

type PaymentRef = { id: string; paymentId: string }

export const downloadPaymentProof = async ({ id, po_no }: Pick<PurchaseOrder, 'id' | 'po_no'>, paymentId: string) =>
  downloadPdf(`/purchase-orders/${id}/payments/${paymentId}/document`, `Bukti-Bayar-${po_no}`)

/** With a clearer proof when there is one. A supplier who said no is asked again */
export const resendPayment = ({ id, paymentId, proof }: PaymentRef & { proof?: File }) => sendForm(id, `payments/${paymentId}/send`, { proof })

export const cancelPayment = async ({ id, paymentId, reason }: PaymentRef & { reason: string }) =>
  (await api.post<OrderResponse>(`/purchase-orders/${id}/payments/${paymentId}/cancel`, { reason })).data.data

/** With proof that the money came back, when it was already paid */
type StopPayload = { id: string; reason: string; proof?: File }

/** Only while nothing arrived */
export const cancelPurchaseOrder = ({ id, ...fields }: StopPayload) => sendForm(id, 'cancel', fields)

/** The supplier does not send the rest, so only what arrived is paid */
export const closePurchaseOrder = ({ id, ...fields }: StopPayload) => sendForm(id, 'close', fields)
