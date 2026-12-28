import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { toTransaction, type ApiTransaction } from '../pages/riwayat-transaksi/types'
import { TRANSACTIONS_QUERY_KEY } from './transaction'

/** open = paid and still to be made or brought; done = brought to the customer, or refunded */
export type OrderState = 'open' | 'done'

/** New orders come in from the customers' phones, so the list looks for them by itself */
const REFRESH_INTERVAL_MS = 10_000

export type CustomerOrderQuery = { order_state: OrderState; search?: string; company_id?: string; page: number; limit: number }

type CustomerOrderList = { data: ApiTransaction[]; meta: { page: number; limit: number; total: number; total_pages: number } }

async function getCustomerOrders(params: CustomerOrderQuery) {
  const { data } = await api.get<CustomerOrderList>('/transactions/customer-orders', { params })
  return { ...data, data: data.data.map(toTransaction) }
}

export const customerOrdersOptions = (query: CustomerOrderQuery) =>
  queryOptions({
    queryKey: [...TRANSACTIONS_QUERY_KEY, 'customer-orders', query],
    queryFn: () => getCustomerOrders(query),
    refetchInterval: REFRESH_INTERVAL_MS,
  })

/** `delivered` false puts an order that was marked by mistake back in the queue */
export const setOrderDelivered = ({ id, delivered }: { id: string; delivered: boolean }) =>
  api.post(`/transactions/${id}/delivery`, { delivered })
