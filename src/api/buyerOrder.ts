import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import type { BuyerSalesOrder, SalesOrderList } from './salesOrder'
import type { OrderItemPayload } from './shop'

const BUYER_ORDERS_QUERY_KEY = ['buyer-orders']

/** The supplier answers in Luma, so an open page looks for the answer by itself */
const REFRESH_INTERVAL_MS = 30_000

/** A supplier the buyer ordered from before; `shop_id` opens its shop */
export type BuyerSupplier = { shop_id: string; name: string; order_count: number; last_ordered_at: string }

export type BuyerDetails = {
  buyer_name: string
  contact_name: string
  contact_phone: string
  address: string
  customer_po_no: string
  note: string
}

export type CreateBuyerOrderPayload = BuyerDetails & {
  shop_id: string
  items: OrderItemPayload[]
  /** What the buyer sees; the API refuses the order when its own total differs */
  total: number
}

/** The buyer's own orders at every supplier, newest first */
export const buyerOrdersOptions = (query: { page: number; limit: number }) =>
  queryOptions({
    queryKey: [...BUYER_ORDERS_QUERY_KEY, 'list', query],
    queryFn: async () => (await api.get<SalesOrderList<BuyerSalesOrder>>('/buyer-orders', { params: query })).data,
    refetchInterval: REFRESH_INTERVAL_MS,
  })

export function useBuyerOrder(id: string) {
  return useQuery({
    queryKey: [...BUYER_ORDERS_QUERY_KEY, 'detail', id],
    queryFn: async () => (await api.get<{ data: BuyerSalesOrder }>(`/buyer-orders/${id}`)).data.data,
    refetchInterval: REFRESH_INTERVAL_MS,
  })
}

export function useBuyerSuppliers() {
  return useQuery({
    queryKey: [...BUYER_ORDERS_QUERY_KEY, 'suppliers'],
    queryFn: async () => (await api.get<{ data: BuyerSupplier[] }>('/buyer-orders/suppliers')).data.data,
  })
}

/** One cart becomes one Sales Order per branch */
export function useCreateBuyerOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateBuyerOrderPayload) => (await api.post<{ data: BuyerSalesOrder[] }>('/buyer-orders', payload)).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: BUYER_ORDERS_QUERY_KEY }),
  })
}
