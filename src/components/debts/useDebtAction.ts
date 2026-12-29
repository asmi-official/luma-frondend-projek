import type { SalesOrder } from '../../api/salesOrder'
import { useDeliveryAction } from '../delivery-order/useDeliveryAction'

/** The lists load again by themselves, so the answer is not needed here */
export const useDebtAction = <T>(send: (payload: T) => Promise<SalesOrder>, onDone: () => void = () => {}) => useDeliveryAction(send, onDone)
