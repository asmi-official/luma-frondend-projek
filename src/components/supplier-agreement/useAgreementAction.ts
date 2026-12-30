import { DEBIT_NOTES_QUERY_KEY } from '../../api/debitNote'
import { PURCHASE_ORDERS_QUERY_KEY } from '../../api/purchaseOrder'
import { AGREEMENTS_QUERY_KEY } from '../../api/supplierAgreement'
import { useChangingMutation } from '../../hooks/useChangingMutation'

/** An agreed price also fills in new purchase orders, and decides what can be billed */
const AGREEMENT_CHANGES = [AGREEMENTS_QUERY_KEY, DEBIT_NOTES_QUERY_KEY, PURCHASE_ORDERS_QUERY_KEY]

export const useAgreementAction = <T, R>(send: (payload: T) => Promise<R>, onSuccess?: (result: R) => void) => useChangingMutation(AGREEMENT_CHANGES, send, onSuccess)
