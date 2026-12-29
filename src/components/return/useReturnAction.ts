import { DEBTS_QUERY_KEY } from '../../api/debt'
import { RETURN_ORDERS_QUERY_KEY, type ReturnOrder } from '../../api/returnOrder'
import { SALES_ORDERS_QUERY_KEY } from '../../api/salesOrder'
import { TRANSACTIONS_QUERY_KEY } from '../../api/transaction'
import { useChangingMutation } from '../../hooks/useChangingMutation'

/** A step of a return also changes its order's deliveries and the sales */
export const RETURN_CHANGES = [DEBTS_QUERY_KEY, RETURN_ORDERS_QUERY_KEY, SALES_ORDERS_QUERY_KEY, TRANSACTIONS_QUERY_KEY]

export const useReturnAction = <T>(send: (payload: T) => Promise<ReturnOrder>, onSuccess?: (order: ReturnOrder) => void) => useChangingMutation(RETURN_CHANGES, send, onSuccess)
