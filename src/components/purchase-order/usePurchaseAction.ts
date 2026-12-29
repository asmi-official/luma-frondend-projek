import { INVENTORY_BATCHES_QUERY_KEY } from '../../api/inventoryBatch'
import { PURCHASE_QUERY_KEY } from '../../api/purchase'
import { PURCHASE_ORDERS_QUERY_KEY } from '../../api/purchaseOrder'
import { PURCHASE_RETURNS_QUERY_KEY } from '../../api/purchaseReturn'
import { useChangingMutation } from '../../hooks/useChangingMutation'

/** A step of a purchase order or its return also changes the stock and the expenses */
export const PURCHASE_CHANGES = [PURCHASE_ORDERS_QUERY_KEY, PURCHASE_RETURNS_QUERY_KEY, INVENTORY_BATCHES_QUERY_KEY, PURCHASE_QUERY_KEY]

export const usePurchaseAction = <T, R>(send: (payload: T) => Promise<R>, onSuccess?: (result: R) => void) => useChangingMutation(PURCHASE_CHANGES, send, onSuccess)
