import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DEBTS_QUERY_KEY } from '../../api/debt'
import { INVENTORY_BATCHES_QUERY_KEY } from '../../api/inventoryBatch'
import { PRODUCTS_QUERY_KEY } from '../../api/product'
import { PRODUCTIONS_QUERY_KEY } from '../../api/production'
import { RETURN_ORDERS_QUERY_KEY } from '../../api/returnOrder'
import { SALES_ORDERS_QUERY_KEY, type SalesOrder } from '../../api/salesOrder'

/** A delivery takes products from the stock, and calling it off brings them back; the last one starts the due date of the bill */
export const DELIVERY_CHANGES = [DEBTS_QUERY_KEY, SALES_ORDERS_QUERY_KEY, RETURN_ORDERS_QUERY_KEY, PRODUCTS_QUERY_KEY, INVENTORY_BATCHES_QUERY_KEY, PRODUCTIONS_QUERY_KEY]

/** Every step of a delivery answers with the latest order, which the open drawer and the list both show.
 * Receiving the replacement of a return finishes that return too */
export function useDeliveryAction<T>(send: (payload: T) => Promise<SalesOrder>, onUpdated: (order: SalesOrder) => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess: onUpdated,
    onSettled: () => DELIVERY_CHANGES.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey })),
  })
}
