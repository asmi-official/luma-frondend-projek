import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { buildListQueryParams, type ListQueryParams } from '../lib/queryFilter'
import type { Unit } from '../utils/unit'
import { PRODUCTS_QUERY_KEY } from './product'
import type { Pack } from '../utils/pack'

export const INVENTORY_BATCHES_QUERY_KEY = ['inventory-batches']

/** A product that uses the item, and how much one product takes */
export type InventoryBatchItem = {
  id: string
  product_id: string
  quantity: number
  unit_id: string
  unit: Unit | null
  product: { id: string; sku: string; name: string; unit: string }
}

/**
 * One purchase of an item, e.g. 100 kg of rice. Buying it again makes a new batch with the same name,
 * which waits until the older one is used up.
 */
export type InventoryBatch = Pack & {
  id: string
  company_id: string
  company: { id: string; company_name: string; company_code: string; company_cabang: boolean } | null
  name: string
  unit_id: string
  /** The unit `stock` and `remaining_stock` are counted in */
  unit: Unit | null
  /** The amount bought */
  stock: number
  remaining_stock: number
  /** Price of 1 unit; null while it was not filled in */
  unit_cost: number | null
  /** 1 = in use, 2 and up = waiting behind older batches of the same item and branch, null = used up */
  queue_position: number | null
  notes: string | null
  /** The purchase order it arrived with; its name and amount are locked */
  po_no: string | null
  items: InventoryBatchItem[]
  created_at: string
  updated_at: string
}

export type InventoryBatchColumn = 'id' | 'company_id' | 'name' | 'stock' | 'remaining_stock' | 'created_at' | 'updated_at'

export type InventoryBatchListResponse = {
  status: string
  message: string
  data: InventoryBatch[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

/** Without `sort`, batches come by name and then oldest first, the order they are used in */
export type InventoryBatchListQuery = ListQueryParams<InventoryBatchColumn> & { search?: string }

export async function getInventoryBatches({ search, ...query }: InventoryBatchListQuery) {
  const { data } = await api.get<InventoryBatchListResponse>('/inventories/batches', {
    params: { ...buildListQueryParams(query), ...(search && { search }) },
  })
  return data
}

export const inventoryBatchesOptions = (query: InventoryBatchListQuery) =>
  queryOptions({
    queryKey: [...INVENTORY_BATCHES_QUERY_KEY, query],
    queryFn: () => getInventoryBatches(query),
  })

type InventoryBatchResponse = { status: string; message: string; data: InventoryBatch }

export type InventoryBatchItemPayload = { product_id: string; quantity: number; unit_id: string }

export type CreateInventoryBatchPayload = {
  company_id: string
  name: string
  unit_id: string
  stock: number
  /** As on the receipt; null = not known */
  total_cost?: number | null
  items: InventoryBatchItemPayload[]
}

/** `items` replaces the whole list */
export type UpdateInventoryBatchPayload = Pick<CreateInventoryBatchPayload, 'name' | 'stock' | 'total_cost' | 'items'> & { id: string }

export async function createInventoryBatch(payload: CreateInventoryBatchPayload) {
  const { data } = await api.post<InventoryBatchResponse>('/inventories/batches', payload)
  return data
}

export async function updateInventoryBatch({ id, ...payload }: UpdateInventoryBatchPayload) {
  const { data } = await api.put<InventoryBatchResponse>(`/inventories/batches/${id}`, payload)
  return data
}

export async function deleteInventoryBatch(id: string) {
  await api.delete(`/inventories/batches/${id}`)
}

function useInvalidateBatches() {
  const queryClient = useQueryClient()
  return () => {
    // What can be made of a product, and what it costs, follow its materials
    void queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY })
    return queryClient.invalidateQueries({ queryKey: INVENTORY_BATCHES_QUERY_KEY })
  }
}

export function useCreateInventoryBatch() {
  const invalidate = useInvalidateBatches()
  return useMutation({ mutationFn: createInventoryBatch, onSuccess: invalidate })
}

export function useUpdateInventoryBatch() {
  const invalidate = useInvalidateBatches()
  return useMutation({ mutationFn: updateInventoryBatch, onSuccess: invalidate })
}

export function useDeleteInventoryBatch() {
  const invalidate = useInvalidateBatches()
  return useMutation({ mutationFn: deleteInventoryBatch, onSuccess: invalidate })
}
