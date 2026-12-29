import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import type { AvailableStock } from './salesOrder'
import { UPLOAD_TIMEOUT_MS, type CreateDeliveryOrderPayload, type DeliveryOrder } from './deliveryOrder'

export const RETURN_ORDERS_QUERY_KEY = ['return-orders']

/** open = agreed with the customer, who still waits for the new goods or the money */
export type ReturnOrderStatus = 'open' | 'done' | 'cancelled'

export type ReturnResolution = 'replacement' | 'refund'

type ReturnOrderItem = AvailableStock & {
  id: string
  sales_order_item_id: string
  quantity: number
  /** Its product as it was sold */
  sales_order_item: { id: string; product_name: string; unit: string; price: string }
}

/** Damaged goods of one received delivery, and how the supplier makes up for them */
export type ReturnOrder = {
  id: string
  return_no: string
  status: ReturnOrderStatus
  resolution: ReturnResolution
  reason: string
  photo_url: string
  /** Who agreed on the customer's side */
  approved_by: string
  refund_amount: string | null
  refund_proof_url: string | null
  /** The names as they were at that step */
  issued_by: string
  finished_at: string | null
  finished_by: string | null
  cancelled_at: string | null
  cancelled_by: string | null
  cancel_reason: string | null
  created_at: string
  items: ReturnOrderItem[]
  /** Deliveries of the new goods with the cancelled ones, the newest first */
  replacements: DeliveryOrder[]
  delivery_order: { id: string; do_no: string; recipient_name: string; address: string }
  sales_order: { id: string; so_no: string; buyer_name: string; contact_name: string; contact_phone: string }
  company: { id: string; company_name: string } | null
}

type Paged<T> = { data: T[]; meta: { page: number; limit: number; total: number; total_pages: number } }

export type ReturnOrderQuery = { status?: ReturnOrderStatus; search?: string; company_id?: string; page: number; limit: number }

export const returnOrdersOptions = (query: ReturnOrderQuery) =>
  queryOptions({
    queryKey: [...RETURN_ORDERS_QUERY_KEY, query],
    queryFn: async () => (await api.get<Paged<ReturnOrder>>('/return-orders', { params: query })).data,
  })

export const returnOrderDetailOptions = (id: string) =>
  queryOptions({
    queryKey: [...RETURN_ORDERS_QUERY_KEY, 'detail', id],
    queryFn: async () => (await api.get<{ data: ReturnOrder }>(`/return-orders/${id}`)).data.data,
  })

/** A received delivery with what can still be returned of it */
export type ReturnableDelivery = {
  id: string
  do_no: string
  received_at: string
  so_no: string
  buyer_name: string
  items: { item_id: string; product_name: string; unit: string; rest: number }[]
}

export const returnableDeliveriesOptions = (query: Omit<ReturnOrderQuery, 'status'>) =>
  queryOptions({
    queryKey: [...RETURN_ORDERS_QUERY_KEY, 'deliveries', query],
    queryFn: async () => (await api.get<Paged<ReturnableDelivery>>('/return-orders/deliveries', { params: query })).data,
  })

export type CreateReturnPayload = {
  delivery_order_id: string
  items: { item_id: string; quantity: number }[]
  photo: File
  reason: string
  approved_by: string
  resolution: ReturnResolution
}

const sendForm = async (url: string, fields: Record<string, string | File>) => {
  const form = new FormData()
  Object.entries(fields).forEach(([name, value]) => form.append(name, value))
  return (await api.post<{ data: ReturnOrder }>(url, form, { timeout: UPLOAD_TIMEOUT_MS })).data.data
}

export const createReturnOrder = ({ items, ...fields }: CreateReturnPayload) => sendForm('/return-orders', { ...fields, items: JSON.stringify(items) })

/** The money is sent by hand; Luma keeps the amount with its proof, and the sales go down by it */
export const refundReturn = ({ id, amount, proof }: { id: string; amount: number; proof: File }) => sendForm(`/return-orders/${id}/refund`, { amount: String(amount), proof })

/** A delivery without a bill, always for everything that was returned */
export const sendReplacement = async ({ id, ...shipping }: Omit<CreateDeliveryOrderPayload, 'orderId' | 'items'> & { id: string }) =>
  (await api.post<{ data: { delivery_id: string; return_order: ReturnOrder } }>(`/return-orders/${id}/replacement`, shipping)).data.data

export const cancelReturnOrder = async ({ id, reason }: { id: string; reason: string }) =>
  (await api.post<{ data: ReturnOrder }>(`/return-orders/${id}/cancel`, { reason })).data.data
