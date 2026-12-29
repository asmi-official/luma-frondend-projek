import { useMutation, useQueryClient } from '@tanstack/react-query'
import { SALES_ORDERS_QUERY_KEY, type SalesOrder } from '../../api/salesOrder'

/** Every step of a delivery answers with the latest order, which the open drawer and the list both show */
export function useDeliveryAction<T>(send: (payload: T) => Promise<SalesOrder>, onUpdated: (order: SalesOrder) => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess: onUpdated,
    onSettled: () => queryClient.invalidateQueries({ queryKey: SALES_ORDERS_QUERY_KEY }),
  })
}
