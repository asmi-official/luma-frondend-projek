import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { downloadPdf } from './downloadPdf'
import type { PurchaseOrder } from './purchaseOrder'
import { SALES_ORDERS_QUERY_KEY, type SalesOrderStatus } from './salesOrder'

/** Goods, or money when `amount` is set; never both */
export type SharedPart = { id: string; name: string | null; unit: string | null; quantity: number | null; amount: number | null }

/** One part of the bonus that went to a Sales Order, or waits for the next one of that customer */
export type BonusShare = SharedPart & {
  customer_name: string
  customer_phone: string
  sales_order: { id: string; so_no: string; status: SalesOrderStatus } | null
  shared_by: string
  created_at: string
}

export type BonusItem = { item_id: string; name: string; unit: string; /** What came so far */ arrived: number; shared: number; rest: number }

/** What a supplier gave for free with an order, and where it went. The money can be shared once goods came in */
export type PurchaseBonus = {
  items: BonusItem[]
  discount: { amount: number; shared: number; rest: number }
  /** The oldest first */
  shares: BonusShare[]
}

/** Waits for a Sales Order of the customer */
export type WaitingShare = SharedPart & { po_no: string }

export const waitingSharesOptions = (query: { company_id: string; customer_phone: string }) =>
  queryOptions({
    queryKey: [...SALES_ORDERS_QUERY_KEY, 'bonus-shares', query],
    queryFn: async () => (await api.get<{ data: WaitingShare[] }>('/sales-orders/bonus-shares', { params: query })).data.data,
  })

export type ShareTarget = { sales_order_id: string } | { customer_name: string; customer_phone: string }

export type ShareBonusPayload = ShareTarget & { id: string; items: { item_id: string; quantity: number }[]; amount: number }

export const shareBonus = async ({ id, ...payload }: ShareBonusPayload) => (await api.post<{ data: PurchaseOrder }>(`/purchase-orders/${id}/shares`, payload)).data.data

/** Back to what is not shared yet, as long as it was not sent or paid */
export const cancelShare = async ({ id, shareId }: { id: string; shareId: string }) => (await api.post<{ data: PurchaseOrder }>(`/purchase-orders/${id}/shares/${shareId}/cancel`)).data.data

/** Which Sales Order and customer got how much, as the supplier sees it too */
export const downloadBonusReport = ({ id, po_no }: Pick<PurchaseOrder, 'id' | 'po_no'>) => downloadPdf(`/purchase-orders/${id}/bonus-report`, `Laporan-Bonus-${po_no}`)
