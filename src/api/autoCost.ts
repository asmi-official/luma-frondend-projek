import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { PRODUCTS_QUERY_KEY, type Product } from './product'

/** A product whose cost was never chosen to be typed or automatic, and can be worked out now */
export type CostSuggestion = Pick<Product, 'id' | 'name' | 'unit' | 'sell_price' | 'bulk_price'> & { cost_price: number; new_cost: number }

/** Under the products key, so it follows every change of a product, its materials, or their prices */
export const costSuggestionsOptions = (company_id: string) =>
  queryOptions({
    queryKey: [...PRODUCTS_QUERY_KEY, 'auto-costs', company_id],
    queryFn: async () => (await api.get<{ data: CostSuggestion[] }>('/products/auto-costs', { params: { company_id } })).data.data,
  })

export function useApplyAutoCosts(onSuccess: () => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { company_id: string; product_ids: string[] }) => {
      await api.post('/products/auto-costs', payload)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY })
      onSuccess()
    },
  })
}
