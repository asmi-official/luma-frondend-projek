import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { buildListQueryParams, type ListQueryParams } from '../lib/queryFilter'
import type { Unit } from '../utils/unit'
import { INVENTORY_QUERY_KEY } from './inventory'
import { PRODUCTS_QUERY_KEY } from './product'

export const INGREDIENTS_QUERY_KEY = ['ingredients']

/** A product that uses the ingredient, and how much one sold product takes */
export type IngredientProduct = {
  id: string
  product_id: string
  quantity: number
  unit_id: string
  unit: Unit | null
  product: { id: string; sku: string; name: string; unit: string }
}

/** Raw material such as rice: not sold itself, but used up when the linked products are sold */
export type Ingredient = {
  id: string
  name: string
  unit_id: string
  /** The unit `stock` is counted in */
  unit: Unit | null
  stock: number
  products: IngredientProduct[]
  created_at: string
  updated_at: string
}

export type IngredientColumn = 'id' | 'name' | 'unit_id' | 'stock' | 'created_at' | 'updated_at'

export type IngredientListResponse = {
  status: string
  message: string
  data: Ingredient[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export type IngredientListQuery = ListQueryParams<IngredientColumn> & { search?: string }

export async function getIngredients({ search, ...query }: IngredientListQuery) {
  const { data } = await api.get<IngredientListResponse>('/ingredients', {
    params: { ...buildListQueryParams(query), ...(search && { search }) },
  })
  return data
}

export function useIngredients(query: IngredientListQuery, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...INGREDIENTS_QUERY_KEY, query],
    queryFn: () => getIngredients(query),
    enabled: options?.enabled ?? true,
  })
}

type IngredientResponse = { status: string; message: string; data: Ingredient }

export type IngredientProductPayload = { product_id: string; quantity: number; unit_id: string }

export type CreateIngredientPayload = {
  name: string
  unit_id: string
  /** Opening stock; later changes go through a stock adjustment */
  stock: number
  products: IngredientProductPayload[]
}

/** `products` replaces the whole list */
export type UpdateIngredientPayload = { id: string; name: string; products: IngredientProductPayload[] }

export async function createIngredient(payload: CreateIngredientPayload) {
  const { data } = await api.post<IngredientResponse>('/ingredients', payload)
  return data
}

export async function updateIngredient({ id, ...payload }: UpdateIngredientPayload) {
  const { data } = await api.put<IngredientResponse>(`/ingredients/${id}`, payload)
  return data
}

export async function deleteIngredient(id: string) {
  await api.delete(`/ingredients/${id}`)
}

/** An ingredient also decides how many of its products can be sold, and its opening stock is logged */
function useInvalidateIngredients() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: INGREDIENTS_QUERY_KEY })
    queryClient.invalidateQueries({ queryKey: INVENTORY_QUERY_KEY })
    queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY })
  }
}

export function useCreateIngredient() {
  const invalidate = useInvalidateIngredients()
  return useMutation({ mutationFn: createIngredient, onSuccess: invalidate })
}

export function useUpdateIngredient() {
  const invalidate = useInvalidateIngredients()
  return useMutation({ mutationFn: updateIngredient, onSuccess: invalidate })
}

export function useDeleteIngredient() {
  const invalidate = useInvalidateIngredients()
  return useMutation({ mutationFn: deleteIngredient, onSuccess: invalidate })
}
