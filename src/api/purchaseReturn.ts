import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { UPLOAD_TIMEOUT_MS } from './deliveryOrder'
import { toForm, type ArrivalPayload, type PurchaseReceipt } from './purchaseOrder'
import { approvalApi } from './returnApproval'
import type { ReturnDocument, ReturnOrderQuery, ReturnResolution } from './returnOrder'
import type { Pack } from '../utils/pack'

export const PURCHASE_RETURNS_QUERY_KEY = ['purchase-returns']

/** Damaged goods that go back to a supplier. Open = the new goods or the money did not come yet */
export type PurchaseReturn = ReturnDocument & {
  items: {
    id: string
    purchase_order_item_id: string
    quantity: number
    /** As it was ordered */
    purchase_order_item: Pack & { id: string; name: string; unit: string; price: number }
  }[]
  /** Arrivals of the new goods, the oldest first */
  receipts: PurchaseReceipt[]
  purchase_order: { id: string; po_no: string; supplier_name: string; supplier_contact: string; supplier_phone: string }
}

type Paged<T> = { data: T[]; meta: { page: number; limit: number; total: number; total_pages: number } }

export const purchaseReturnsOptions = (query: ReturnOrderQuery) =>
  queryOptions({
    queryKey: [...PURCHASE_RETURNS_QUERY_KEY, query],
    queryFn: async () => (await api.get<Paged<PurchaseReturn>>('/purchase-returns', { params: query })).data,
  })

export const purchaseReturnDetailOptions = (id: string) =>
  queryOptions({
    queryKey: [...PURCHASE_RETURNS_QUERY_KEY, 'detail', id],
    queryFn: async () => (await api.get<{ data: PurchaseReturn }>(`/purchase-returns/${id}`)).data.data,
  })

/** A price that was claimed as too high: goods beyond `unclaimed` go back at `agreed_price`, because the difference was billed already */
export type PriceCorrection = { unclaimed: number; agreed_price: number }

/** A purchase order with what can still be returned of it */
export type ReturnableOrder = {
  id: string
  po_no: string
  supplier_name: string
  supplier_contact: string
  /** Still to be paid; money for returned goods is taken off this first */
  remaining: number
  items: (Pack & { item_id: string; name: string; unit: string; price: number; rest: number; claimed: PriceCorrection | null })[]
}

export const returnableOrdersOptions = (query: Omit<ReturnOrderQuery, 'status'>) =>
  queryOptions({
    queryKey: [...PURCHASE_RETURNS_QUERY_KEY, 'orders', query],
    queryFn: async () => (await api.get<Paged<ReturnableOrder>>('/purchase-returns/orders', { params: query })).data,
  })

export type CreatePurchaseReturnPayload = {
  purchase_order_id: string
  items: { item_id: string; quantity: number }[]
  photo: File
  reason: string
  resolution: ReturnResolution
  /** Left out = the full price of the goods */
  refund_amount?: number
}

const sendForm = async (url: string, fields: Record<string, string | File | undefined>) =>
  (await api.post<{ data: PurchaseReturn }>(url, toForm(fields), { timeout: UPLOAD_TIMEOUT_MS })).data.data

/** The stock goes down once the supplier agrees */
export const createPurchaseReturn = ({ items, refund_amount, ...fields }: CreatePurchaseReturnPayload) =>
  sendForm('/purchase-returns', { ...fields, refund_amount: refund_amount?.toString(), items: JSON.stringify(items) })

/** The new goods can come in parts; the last ones finish the return */
export const receiveReplacement = ({ id, items, ...fields }: ArrivalPayload) =>
  sendForm(`/purchase-returns/${id}/replacement`, { ...fields, items: JSON.stringify(items) })

/** Lowers Pengeluaran by the agreed amount */
export const receiveRefund = ({ id, proof }: { id: string; proof: File }) => sendForm(`/purchase-returns/${id}/refund`, { proof })

export const purchaseReturnApproval = approvalApi<PurchaseReturn>('/purchase-returns', PURCHASE_RETURNS_QUERY_KEY)

export const cancelPurchaseReturn = async ({ id, reason }: { id: string; reason: string }) =>
  (await api.post<{ data: PurchaseReturn }>(`/purchase-returns/${id}/cancel`, { reason })).data.data
