import { DEBIT_NOTES_QUERY_KEY } from '../../api/debitNote'
import { PRODUCTS_QUERY_KEY } from '../../api/product'
import { AGREEMENTS_QUERY_KEY } from '../../api/supplierAgreement'
import { TRADE_PROMOS_QUERY_KEY } from '../../api/tradePromo'
import { useChangingMutation } from '../../hooks/useChangingMutation'
import { PURCHASE_CHANGES } from '../purchase-order/usePurchaseAction'

/** An accepted repayment also changes a bill, the expenses or the stock */
const NOTE_CHANGES = [DEBIT_NOTES_QUERY_KEY, AGREEMENTS_QUERY_KEY, TRADE_PROMOS_QUERY_KEY, PRODUCTS_QUERY_KEY, ...PURCHASE_CHANGES]

export const useNoteAction = <T, R>(send: (payload: T) => Promise<R>, onSuccess?: (result: R) => void) => useChangingMutation(NOTE_CHANGES, send, onSuccess)
