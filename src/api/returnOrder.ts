import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { approvalApi } from './returnApproval'
import type { AvailableStock } from './salesOrder'
import { UPLOAD_TIMEOUT_MS, type CreateDeliveryOrderPayload, type DeliveryOrder } from './deliveryOrder'
import type { Pack } from '../utils/pack'

export const RETURN_ORDERS_QUERY_KEY = ['return-orders']

/**
 * proposed = waits until the customer or supplier agrees; revising = they asked for a change;
 * open = official and locked, the new goods or the money did not come yet
 */
export type ReturnOrderStatus = 'proposed' | 'revising' | 'open' | 'done' | 'cancelled'

/** damaged = received and broken; unfulfilled = paid but can not be delivered, so without photo and delivery */
export type ReturnKind = 'damaged' | 'unfulfilled'

export type ReturnResolution = 'replacement' | 'refund'

type ReturnOrderItem = AvailableStock & {
  id: string
  sales_order_item_id: string
  quantity: number
  /** Its product as it was sold */
  sales_order_item: Pack & { id: string; product_name: string; unit: string; price: string }
}

/** One step of the negotiation about the amounts */
export type ReturnHistoryEntry = { type: 'proposed' | 'change_requested'; at: string; by: string; text: string; /** What of the order is still delivered */ rest?: string }

/** What a return of a customer and one to a supplier have in common */
export type ReturnDocument = {
  id: string
  return_no: string
  kind: ReturnKind
  status: ReturnOrderStatus
  /** Oldest first */
  history: ReturnHistoryEntry[]
  resolution: ReturnResolution
  reason: string
  photo_url: string | null
  /** Who agreed on the other side; null until it is official */
  approved_by: string | null
  approved_at: string | null
  /** Only when a colleague wrote the approval down instead of the other side tapping the link */
  approval_proof_url: string | null
  approval_recorded_by: string | null
  /** The money both sides agreed on */
  refund_amount: string | null
  /** The part of it that is taken off an unpaid bill, so only the rest is transferred */
  offset_amount: string
  /** Where it goes: bank, number and name in one text */
  refund_account: string | null
  refund_proof_url: string | null
  /** The names as they were at that step */
  issued_by: string
  finished_at: string | null
  finished_by: string | null
  cancelled_at: string | null
  cancelled_by: string | null
  cancel_reason: string | null
  /** Last time the PDF reached their WhatsApp */
  document_sent_at: string | null
  created_at: string
  company: { id: string; company_name: string } | null
}

export type ReturnOrder = ReturnDocument & {
  items: ReturnOrderItem[]
  /** Deliveries of the new goods with the cancelled ones, the newest first */
  replacements: DeliveryOrder[]
  /** Null when the goods were never delivered */
  delivery_order: { id: string; do_no: string; recipient_name: string; address: string } | null
  sales_order: { id: string; so_no: string; buyer_name: string; contact_name: string; contact_phone: string }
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
  /** Still to be paid; money for returned goods is taken off this first */
  remaining: number
  items: (Pack & { item_id: string; product_name: string; unit: string; price: string; rest: number })[]
}

export const returnableDeliveriesOptions = (query: Omit<ReturnOrderQuery, 'status'>) =>
  queryOptions({
    queryKey: [...RETURN_ORDERS_QUERY_KEY, 'deliveries', query],
    queryFn: async () => (await api.get<Paged<ReturnableDelivery>>('/return-orders/deliveries', { params: query })).data,
  })

/** A running order with what is not delivered yet */
export type UnsentOrder = {
  id: string
  so_no: string
  buyer_name: string
  remaining: number
  has_shipped: boolean
  items: (Pack & { item_id: string; product_name: string; unit: string; price: string; quantity: number; rest: number })[]
}

export const unsentOrdersOptions = (query: Omit<ReturnOrderQuery, 'status'> & { order_id?: string }) =>
  queryOptions({
    queryKey: [...RETURN_ORDERS_QUERY_KEY, 'orders', query],
    queryFn: async () => (await api.get<Paged<UnsentOrder>>('/return-orders/orders', { params: query })).data,
  })

export type CreateReturnPayload = {
  delivery_order_id: string
  items: { item_id: string; quantity: number }[]
  photo: File
  reason: string
  resolution: ReturnResolution
  /** Left out = the full price of the goods */
  refund_amount?: number
}

const sendForm = async (url: string, fields: Record<string, string | number | File | undefined>) => {
  const form = new FormData()
  Object.entries(fields).forEach(([name, value]) => value !== undefined && form.append(name, value instanceof File ? value : String(value)))
  return (await api.post<{ data: ReturnOrder }>(url, form, { timeout: UPLOAD_TIMEOUT_MS })).data.data
}

export const createReturnOrder = ({ items, ...fields }: CreateReturnPayload) => sendForm('/return-orders', { ...fields, items: JSON.stringify(items) })

/** Paid goods that can not be delivered: always the money back, at the price that was paid */
export const createUnfulfilledReturn = ({ items, ...fields }: { sales_order_id: string; items: { item_id: string; quantity: number }[]; reason: string }) =>
  sendForm('/return-orders', { ...fields, kind: 'unfulfilled', items: JSON.stringify(items) })

/** The money is sent by hand; Luma keeps the proof, and the sales go down by the agreed amount */
export const refundReturn = ({ id, proof }: { id: string; proof: File }) => sendForm(`/return-orders/${id}/refund`, { proof })

export const salesReturnApproval = approvalApi<ReturnOrder>('/return-orders', RETURN_ORDERS_QUERY_KEY)

/** A delivery without a bill, always for everything that was returned */
export const sendReplacement = async ({ id, ...shipping }: Omit<CreateDeliveryOrderPayload, 'orderId' | 'items'> & { id: string }) =>
  (await api.post<{ data: { delivery_id: string; return_order: ReturnOrder } }>(`/return-orders/${id}/replacement`, shipping)).data.data

export const cancelReturnOrder = async ({ id, reason }: { id: string; reason: string }) =>
  (await api.post<{ data: ReturnOrder }>(`/return-orders/${id}/cancel`, { reason })).data.data
