import { api } from '../lib/axios'
import { saveBlob } from '../utils/saveBlob'
import type { SalesOrder } from './salesOrder'

/** Phone photos over a mobile connection */
const UPLOAD_TIMEOUT_MS = 60_000

export type DeliveryOrderStatus = 'shipping' | 'received' | 'cancelled'

/** What the customer sees of a delivery */
export type CustomerDelivery = {
  id: string
  do_no: string
  status: DeliveryOrderStatus
  created_at: string
  received_at: string | null
  items: { sales_order_item_id: string; quantity: number }[]
}

/** One delivery of a Sales Order; an order can be sent in parts */
export type DeliveryOrder = CustomerDelivery & {
  recipient_name: string
  sender_name: string | null
  address: string
  /** Photo of the signed delivery note, which finishes the delivery */
  receipt_url: string | null
}

export type DeliveryOrderForm = { recipient_name: string; sender_name: string; address: string }
export type CreateDeliveryOrderPayload = DeliveryOrderForm & { orderId: string; items: { item_id: string; quantity: number }[] }

type OrderResponse = { data: SalesOrder }

export const createDeliveryOrder = async ({ orderId, ...body }: CreateDeliveryOrderPayload) =>
  (await api.post<{ data: { delivery_id: string; order: SalesOrder } }>(`/sales-orders/${orderId}/deliveries`, body)).data.data

export async function downloadDeliveryNote({ orderId, delivery }: { orderId: string; delivery: Pick<DeliveryOrder, 'id' | 'do_no'> }) {
  const { data } = await api.get<Blob>(`/sales-orders/${orderId}/deliveries/${delivery.id}/note`, { responseType: 'blob' })
  saveBlob(data, `Surat-Jalan-${delivery.do_no.replace(/\//g, '-')}.pdf`)
}

export const uploadDeliveryReceipt = async ({ orderId, id, photo }: { orderId: string; id: string; photo: File }) => {
  const form = new FormData()
  form.append('photo', photo)
  return (await api.post<OrderResponse>(`/sales-orders/${orderId}/deliveries/${id}/receipt`, form, { timeout: UPLOAD_TIMEOUT_MS })).data.data
}

export const cancelDeliveryOrder = async ({ orderId, id }: { orderId: string; id: string }) =>
  (await api.post<OrderResponse>(`/sales-orders/${orderId}/deliveries/${id}/cancel`)).data.data
