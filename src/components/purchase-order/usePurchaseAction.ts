import { useMutation, useQueryClient } from '@tanstack/react-query'
import { INVENTORY_BATCHES_QUERY_KEY } from '../../api/inventoryBatch'
import { PURCHASE_QUERY_KEY } from '../../api/purchase'
import { PURCHASE_ORDERS_QUERY_KEY } from '../../api/purchaseOrder'
import { PURCHASE_RETURNS_QUERY_KEY } from '../../api/purchaseReturn'

const CHANGED = [PURCHASE_ORDERS_QUERY_KEY, PURCHASE_RETURNS_QUERY_KEY, INVENTORY_BATCHES_QUERY_KEY, PURCHASE_QUERY_KEY]

/** A step of a purchase order or its return also changes the stock and the expenses, so all of them load again */
export function usePurchaseAction<T, R>(send: (payload: T) => Promise<R>, onSuccess?: (result: R) => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess,
    onSettled: () => CHANGED.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey })),
  })
}
