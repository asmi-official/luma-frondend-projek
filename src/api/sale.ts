import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { buildListQueryParams, type ListQueryParams } from '../lib/queryFilter'
import type { PaymentMethod } from '../pages/kasir/types'

export const SALES_QUERY_KEY = ['sales']

/** One paid order from the cashier; amounts are decimals as text */
export type Sale = {
  id: string
  /** e.g. TRX/2026/N2TW/0000001 */
  sale_number: string
  company_id: string
  company: { id: string; company_name: string } | null
  cashier_name: string
  payment_method: PaymentMethod
  subtotal: string
  tax: string
  total: string
  status: 'paid'
  items: { id: string; product_id: string; product_name: string; quantity: number; unit_price: string; subtotal: string }[]
  created_at: string
}

export type SaleColumn = 'company_id' | 'payment_method' | 'status' | 'created_at'

export type SaleListResponse = {
  status: string
  message: string
  /** Sum of `total` over every sale that matches, not just this page */
  total_sales: number
  data: Sale[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export type SaleListQuery = ListQueryParams<SaleColumn> & {
  /** Transaction number, cashier or product name */
  search?: string
  /** YYYY-MM-DD, sent together (max 90 days) */
  start_date?: string
  end_date?: string
}

export async function getSales({ search, start_date, end_date, ...query }: SaleListQuery) {
  const { data } = await api.get<SaleListResponse>('/sales', {
    params: {
      ...buildListQueryParams(query),
      ...(search && { search }),
      ...(start_date && end_date && { start_date, end_date }),
    },
  })
  return data
}

export function useSales(query: SaleListQuery) {
  return useQuery({ queryKey: [...SALES_QUERY_KEY, query], queryFn: () => getSales(query) })
}

export type CreateSalePayload = {
  /** One UUID per payment: sending it again returns the recorded sale instead of taking the stock twice */
  client_reference: string
  payment_method: PaymentMethod
  /** What the customer was shown; the API refuses when its own total differs */
  total: number
  items: { product_id: string; quantity: number }[]
}

/** Records the sale and takes its stock (ingredients or product) in one step */
export async function createSale(payload: CreateSalePayload) {
  const { data } = await api.post<{ status: string; message: string; data: Sale }>('/sales', payload)
  return data
}
