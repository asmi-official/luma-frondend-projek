import { useMutation, useQueryClient } from '@tanstack/react-query'
import { RETURN_ORDERS_QUERY_KEY } from '../../api/returnOrder'
import { SALES_ORDERS_QUERY_KEY, type SalesOrder } from '../../api/salesOrder'

/** Every step of a delivery answers with the latest order, which the open drawer and the list both show.
 * Receiving the replacement of a return finishes that return too */
export function useDeliveryAction<T>(send: (payload: T) => Promise<SalesOrder>, onUpdated: (order: SalesOrder) => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess: onUpdated,
    onSettled: () => [SALES_ORDERS_QUERY_KEY, RETURN_ORDERS_QUERY_KEY].forEach((queryKey) => void queryClient.invalidateQueries({ queryKey })),
  })
}
