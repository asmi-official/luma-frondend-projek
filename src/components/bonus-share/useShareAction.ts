import { PRODUCTS_QUERY_KEY } from '../../api/product'
import { SALES_ORDERS_QUERY_KEY } from '../../api/salesOrder'
import { useChangingMutation } from '../../hooks/useChangingMutation'
import { PURCHASE_CHANGES } from '../purchase-order/usePurchaseAction'

/** Sharing changes the Sales Order and its bill too */
export const useShareAction = <T, R>(send: (payload: T) => Promise<R>, onSuccess: () => void) => useChangingMutation([...PURCHASE_CHANGES, SALES_ORDERS_QUERY_KEY, PRODUCTS_QUERY_KEY], send, onSuccess)
