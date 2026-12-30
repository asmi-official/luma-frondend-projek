import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { downloadPdf } from './downloadPdf'
import type { SalesOrder } from './salesOrder'

/** Phone photos over a mobile connection */
export const UPLOAD_TIMEOUT_MS = 60_000

/** checking = the customer sent a photo of the signed note, which the supplier still has to look at */
export type DeliveryOrderStatus = 'shipping' | 'checking' | 'received' | 'cancelled'

export type ShippingPayer = 'company' | 'customer'

/** What the customer sees of a delivery */
export type CustomerDelivery = {
  id: string
  do_no: string
  status: DeliveryOrderStatus
  /** Sent with a courier service, so the customer photographs the signed note */
  by_courier: boolean
  /** New goods for damaged ones, outside what was ordered */
  is_replacement: boolean
  created_at: string
  received_at: string | null
  /** What arrived can be less than what was sent; null until the delivery is finished */
  items: { sales_order_item_id: string; quantity: number; received_quantity: number | null }[]
}

type DeliveryItem = CustomerDelivery['items'][number] & {
  /** The product's stock just before this delivery took from it; null when it did not */
  stock_before: number | null
  /** Its materials were used instead of a stock of its own */
  made_to_order: boolean
  /** Came back in good condition, so it is in stock again */
  returned_quantity: number | null
}

/** One delivery of a Sales Order; an order can be sent in parts */
export type DeliveryOrder = Omit<CustomerDelivery, 'by_courier' | 'is_replacement' | 'items'> & {
  items: DeliveryItem[]
  /** The return whose damaged goods it replaces, outside what was ordered */
  return_order_id: string | null
  recipient_name: string
  /** The driver, or the one of the team who takes it along */
  sender_name: string | null
  address: string
  /** Null when the own team delivers */
  courier: string | null
  driver_phone: string | null
  vehicle_no: string | null
  shipping_paid_by: ShippingPayer | null
  /** Only when the supplier pays it */
  shipping_cost: string | null
  /** Photo of the signed delivery note, which finishes the delivery */
  receipt_url: string | null
  /** When the customer sent it */
  receipt_uploaded_at: string | null
  /** Why the last photo of the customer was refused */
  receipt_reject_reason: string | null
  /** Why less arrived than was sent */
  shortage_reason: string | null
  original_returned_at: string | null
  /** The names as they were at that step */
  issued_by: string | null
  received_by: string | null
  cancelled_by: string | null
  cancelled_at: string | null
  /** Missing for deliveries cancelled before it was asked */
  cancel_reason: string | null
  /** When the customer last got the PDF on WhatsApp */
  note_sent_at: string | null
}

export type CreateDeliveryOrderPayload = {
  recipient_name: string
  sender_name: string
  address: string
  /** The rest is only for a courier service, and then required */
  courier?: string
  driver_phone?: string
  vehicle_no?: string
  shipping_paid_by?: ShippingPayer
  shipping_cost?: number
  orderId: string
  items: { item_id: string; quantity: number }[]
}

type OrderResponse = { data: SalesOrder }

const deliveryUrl = (orderId: string, id: string) => `/sales-orders/${orderId}/deliveries/${id}`

export const createDeliveryOrder = async ({ orderId, ...body }: CreateDeliveryOrderPayload) =>
  (await api.post<{ data: { delivery_id: string; order: SalesOrder } }>(`/sales-orders/${orderId}/deliveries`, body)).data.data

export async function downloadDeliveryNote({ orderId, delivery }: { orderId: string; delivery: Pick<DeliveryOrder, 'id' | 'do_no'> }) {
  await downloadPdf(`${deliveryUrl(orderId, delivery.id)}/note`, `Surat-Jalan-${delivery.do_no}`)
}

/** Leave `items` out when everything arrived; the reason is required when something is missing */
export type HandoverPayload = { items?: { item_id: string; received: number; returned: number }[]; reason?: string }

type ReceiptPayload = HandoverPayload & { orderId: string; id: string }

export const uploadDeliveryReceipt = async ({ orderId, id, photo, items, reason }: ReceiptPayload & { photo: File }) => {
  const form = new FormData()
  form.append('photo', photo)
  if (items) form.append('items', JSON.stringify(items))
  if (reason) form.append('reason', reason)
  return (await api.post<OrderResponse>(`/sales-orders/${orderId}/deliveries/${id}/receipt`, form, { timeout: UPLOAD_TIMEOUT_MS })).data.data
}

/** It stays on record with its reason; an issued delivery is never changed or deleted.
 * `is_made` is only asked for products made to order: their materials come back when they were not made yet.
 * Leave `items` out when all goods came back */
export const cancelDeliveryOrder = async ({ orderId, id, ...body }: { orderId: string; id: string; reason: string; is_made?: boolean; items?: { item_id: string; returned: number }[] }) =>
  (await api.post<OrderResponse>(`${deliveryUrl(orderId, id)}/cancel`, body)).data.data

/** The photo of the customer is good, so the delivery is finished */
export const acceptDeliveryReceipt = async ({ orderId, id, ...body }: ReceiptPayload) =>
  (await api.post<OrderResponse>(`${deliveryUrl(orderId, id)}/receipt/accept`, body)).data.data

/** The customer hears the reason on WhatsApp and sends another photo */
export const rejectDeliveryReceipt = async ({ id, deliveryId, reason }: { id: string; deliveryId?: string; reason: string }) =>
  (await api.post<OrderResponse>(`${deliveryUrl(id, deliveryId!)}/receipt/reject`, { reason })).data.data

/** Whether the paper itself came back; the delivery is finished without it */
export const markOriginalNote = async ({ orderId, id, returned }: { orderId: string; id: string; returned: boolean }) =>
  (await api.post<OrderResponse>(`${deliveryUrl(orderId, id)}/original`, { returned })).data.data

/** The delivery note and its link once more, to the customer's WhatsApp */
export const sendDeliveryNote = async ({ orderId, id }: { orderId: string; id: string }) => {
  return (await api.post<OrderResponse>(`${deliveryUrl(orderId, id)}/note/send`)).data.data
}

/** running = on the way or waiting for its photo to be checked */
export type DeliveryStage = 'running' | 'received' | 'cancelled'

/** A delivery in the list of all orders, with what it needs of its order */
export type DeliveryRow = DeliveryOrder & { sales_order: Pick<SalesOrder, 'id' | 'so_no' | 'buyer_name' | 'company'> & { items: Pick<SalesOrder['items'][number], 'id' | 'product_name' | 'unit' | 'pack_unit' | 'pack_size' | 'quantity'>[] } }

export type DeliveryListQuery = { status: DeliveryStage | 'checking'; search?: string; company_id?: string; page: number; limit: number }

export const deliveriesOptions = (query: DeliveryListQuery) =>
  queryOptions({
    queryKey: ['sales-orders', 'deliveries', query],
    queryFn: async () => (await api.get<{ data: DeliveryRow[]; meta: { page: number; limit: number; total: number; total_pages: number } }>('/delivery-orders', { params: query })).data,
    refetchInterval: 30_000,
  })
