import { useMutation, useQueryClient } from '@tanstack/react-query'
import { RETURN_ORDERS_QUERY_KEY, type ReturnOrder } from '../../api/returnOrder'
import { SALES_ORDERS_QUERY_KEY } from '../../api/salesOrder'
import { TRANSACTIONS_QUERY_KEY } from '../../api/transaction'

/** A step of a return also changes its order's deliveries and the sales, so all of them load again */
export function useReturnAction<T>(send: (payload: T) => Promise<ReturnOrder>, onSuccess?: (order: ReturnOrder) => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess,
    onSettled: () =>
      [RETURN_ORDERS_QUERY_KEY, SALES_ORDERS_QUERY_KEY, TRANSACTIONS_QUERY_KEY].forEach((queryKey) => void queryClient.invalidateQueries({ queryKey })),
  })
}
