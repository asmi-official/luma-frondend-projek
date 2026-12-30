import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'

export const PRODUCTIONS_QUERY_KEY = ['productions']

export type ProductionStatus = 'running' | 'done' | 'cancelled'

/** Materials made into products. The materials leave the stock when it starts, the products enter it when it is done */
export type Production = {
  id: string
  production_no: string
  status: ProductionStatus
  product_id: string
  product_name: string
  unit: string
  /** What was planned */
  quantity: number
  /** What came out good; null until it is done */
  result_quantity: number | null
  /** Why fewer came out than planned */
  failure_note: string | null
  worker_name: string
  /** The names as they were at that step */
  started_by: string
  finished_at: string | null
  finished_by: string | null
  cancelled_at: string | null
  cancelled_by: string | null
  cancel_reason: string | null
  created_at: string
  company: { id: string; company_name: string } | null
  /** The product's stock now */
  product_stock: number
  /** null while a material has no price */
  material_cost: number | null
  /** The cost of one good product; null until it is done, or without good ones or prices */
  unit_cost: number | null
  /** The stock it was averaged with; null when the cost of the product is typed */
  stock_before: number | null
  cost_before: number | null
  materials: { name: string; unit: string; quantity: number; cost: number | null }[]
}

type Paged<T> = { data: T[]; meta: { page: number; limit: number; total: number; total_pages: number } }

export type ProductionQuery = { status?: ProductionStatus; search?: string; company_id?: string; page: number; limit: number }

export const productionsOptions = (query: ProductionQuery) =>
  queryOptions({
    queryKey: [...PRODUCTIONS_QUERY_KEY, query],
    queryFn: async () => (await api.get<Paged<Production>>('/productions', { params: query })).data,
  })

export const productionDetailOptions = (id: string) =>
  queryOptions({
    queryKey: [...PRODUCTIONS_QUERY_KEY, 'detail', id],
    queryFn: async () => (await api.get<{ data: Production }>(`/productions/${id}`)).data.data,
  })

/** What a number of products takes from Inventory; `max` is the most that can be made now */
export type MaterialPlan = { max: number; materials: { name: string; unit: string; needed: number; stock: number; short: number }[] }

export const materialPlanOptions = (query: { product_id: string; quantity: number }) =>
  queryOptions({
    queryKey: [...PRODUCTIONS_QUERY_KEY, 'materials', query],
    queryFn: async () => (await api.get<{ data: MaterialPlan }>('/productions/materials', { params: query })).data.data,
  })

type ProductionResponse = { data: Production }

export type StartProductionPayload = { product_id: string; quantity: number; worker_name: string }

export const startProduction = async (payload: StartProductionPayload) => (await api.post<ProductionResponse>('/productions', payload)).data.data

export const finishProduction = async ({ id, ...body }: { id: string; result_quantity: number; failure_note: string }) =>
  (await api.post<ProductionResponse>(`/productions/${id}/finish`, body)).data.data

/** The materials go back into the stock */
export const cancelProduction = async ({ id, reason }: { id: string; reason: string }) =>
  (await api.post<ProductionResponse>(`/productions/${id}/cancel`, { reason })).data.data
