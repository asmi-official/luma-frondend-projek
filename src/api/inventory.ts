import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { buildListQueryParams, type ListQueryParams } from '../lib/queryFilter'
import { PRODUCTS_QUERY_KEY } from './product'

export const INVENTORY_QUERY_KEY = ['inventories']

/** Draft can still be edited; Selesai is final and rejected by the API on update */
export type StatusDocument = 'Draft' | 'Selesai'

/**
 * A stock change of one product or one ingredient, recorded at one company (branch or head office).
 * Draft leaves the stock alone; Selesai has been applied to it. Sales at the cashier add their own (sale_id).
 */
export type Inventory = {
  id: string
  company_id: string
  /** Exactly one of product_id and ingredient_id is set */
  product_id: string | null
  ingredient_id: string | null
  sale_id: string | null
  /** One of STOCK_ADJUSTMENT_TYPES */
  type_of_adjustment: string
  /** Adjusted quantity (whole for products, may be a fraction for ingredients), always >= 0; the direction comes from type_of_adjustment */
  stock: number
  reason: string
  notes: string | null
  status_document: StatusDocument
  user_id: string
  owner_id: string
  product: { id: string; sku: string; name: string; unit: string; stock: number } | null
  ingredient: { id: string; name: string; stock: number; unit_id: string; unit: { id: string; value_param: string } | null } | null
  company: { id: string; company_name: string; company_code: string; company_cabang: boolean } | null
  created_at: string
  created_by: string
  updated_at: string
  updated_by: string
  deleted_at: string | null
  deleted_by: string | null
}

export type InventoryColumn =
  | 'id'
  | 'company_id'
  | 'product_id'
  | 'ingredient_id'
  | 'type_of_adjustment'
  | 'stock'
  | 'reason'
  | 'status_document'
  | 'user_id'
  | 'created_at'
  | 'created_by'
  | 'updated_at'
  | 'updated_by'

export type InventoryListResponse = {
  status: string
  message: string
  /** Counted without the status filter, so both numbers stay visible while filtering by status */
  count_document_draft: number
  count_document_selesai: number
  /** Distinct products with at least one adjustment */
  count_product: number
  data: Inventory[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export type InventoryListQuery = ListQueryParams<InventoryColumn> & {
  /** Case-insensitive search on reason, notes, product name, product SKU, ingredient name and branch name */
  search?: string
  /** YYYY-MM-DD; with end_date, limits created_at to this range (max 90 days, sent together) */
  start_date?: string
  end_date?: string
}

export async function getInventories(query?: InventoryListQuery) {
  const { search, start_date, end_date, ...rest } = query ?? {}
  const params = query ? buildListQueryParams(rest) : undefined

  if (search) params!.search = search
  if (start_date && end_date) {
    params!.start_date = start_date
    params!.end_date = end_date
  }

  const { data } = await api.get<InventoryListResponse>('/inventories', { params })
  return data
}

export function useInventories(query?: InventoryListQuery, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...INVENTORY_QUERY_KEY, query],
    queryFn: () => getInventories(query),
    enabled: options?.enabled ?? true,
  })
}

type InventoryResponse = {
  status: string
  message: string
  data: Inventory
}

export async function getInventoryDetail(id: string) {
  const { data } = await api.get<InventoryResponse>(`/inventories/${id}`)
  return data
}

export function useInventoryDetail(id: string | null) {
  return useQuery({
    queryKey: [...INVENTORY_QUERY_KEY, 'detail', id],
    queryFn: () => getInventoryDetail(id as string),
    enabled: Boolean(id),
  })
}

export type CreateInventoryPayload = {
  company_id: string
  product_id?: string
  ingredient_id?: string
  type_of_adjustment: string
  stock: number
  reason: string
  notes?: string | null
  status_document?: StatusDocument
}

export type UpdateInventoryPayload = Partial<CreateInventoryPayload> & { id: string }

export async function createInventory(payload: CreateInventoryPayload) {
  const { data } = await api.post<InventoryResponse>('/inventories', payload)
  return data
}

export async function updateInventory({ id, ...payload }: UpdateInventoryPayload) {
  const { data } = await api.put<InventoryResponse>(`/inventories/${id}`, payload)
  return data
}

export async function deleteInventory(id: string) {
  const { data } = await api.delete<{ status: string; message: string; data: null }>(`/inventories/${id}`)
  return data
}

function useInvalidateInventories() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: INVENTORY_QUERY_KEY })
    queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY })
    queryClient.invalidateQueries({ queryKey: ['ingredients'] })
  }
}

export function useCreateInventory() {
  const invalidate = useInvalidateInventories()
  return useMutation({ mutationFn: createInventory, onSuccess: invalidate })
}

export function useUpdateInventory() {
  const invalidate = useInvalidateInventories()
  return useMutation({ mutationFn: updateInventory, onSuccess: invalidate })
}

export function useDeleteInventory() {
  const invalidate = useInvalidateInventories()
  return useMutation({ mutationFn: deleteInventory, onSuccess: invalidate })
}
