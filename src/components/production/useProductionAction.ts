import { useMutation, useQueryClient } from '@tanstack/react-query'
import { INVENTORY_BATCHES_QUERY_KEY } from '../../api/inventoryBatch'
import { PRODUCTIONS_QUERY_KEY, type Production } from '../../api/production'
import { PRODUCTS_QUERY_KEY } from '../../api/product'
import { SALES_ORDERS_QUERY_KEY } from '../../api/salesOrder'

const CHANGED = [PRODUCTIONS_QUERY_KEY, PRODUCTS_QUERY_KEY, INVENTORY_BATCHES_QUERY_KEY, SALES_ORDERS_QUERY_KEY]

/** A step of a production changes the stock of its product or its materials, so all of them load again */
export function useProductionAction<T>(send: (payload: T) => Promise<Production>, onSuccess?: (production: Production) => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess,
    onSettled: () => CHANGED.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey })),
  })
}
