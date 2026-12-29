import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'

export const SALES_ORDERS_QUERY_KEY = ['sales-orders']

/** New orders come in from the buyers' phones, so the list looks for them by itself */
const REFRESH_INTERVAL_MS = 30_000

/** waiting = the supplier has not answered yet; confirmed = accepted, not paid yet; paid = being made */
export type SalesOrderStatus = 'waiting' | 'confirmed' | 'paid' | 'sent' | 'rejected'

/** The steps of the supplier's list; history = sent or rejected */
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

/** A bulk order from the online shop, for one branch of the supplier */
export type SalesOrder = {
  id: string
  so_no: string
  status: SalesOrderStatus
  buyer_name: string
  contact_name: string
  contact_phone: string
  address: string
  /** The buyer's own purchase order number */
  customer_po_no: string | null
  note: string | null
  total: string
  confirmed_at: string | null
  paid_at: string | null
  sent_at: string | null
  rejected_at: string | null
  reject_reason: string | null
  company_id: string
  company: { id: string; company_name: string } | null
  items: SalesOrderItem[]
  created_at: string
}

export type SalesOrderList = { data: SalesOrder[]; meta: { page: number; limit: number; total: number; total_pages: number } }

export type SalesOrderQuery = { status: SalesOrderStage; search?: string; company_id?: string; page: number; limit: number }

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

/** Only a paid order can be marked as sent */
export const sendSalesOrder = async (id: string) => (await api.post<{ data: SalesOrder }>(`/sales-orders/${id}/send`)).data.data
