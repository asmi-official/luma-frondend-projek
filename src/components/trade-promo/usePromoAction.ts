import { DEBIT_NOTES_QUERY_KEY } from '../../api/debitNote'
import { AGREEMENTS_QUERY_KEY } from '../../api/supplierAgreement'
import { TRADE_PROMOS_QUERY_KEY } from '../../api/tradePromo'
import { useChangingMutation } from '../../hooks/useChangingMutation'

const PROMO_CHANGES = [TRADE_PROMOS_QUERY_KEY, AGREEMENTS_QUERY_KEY, DEBIT_NOTES_QUERY_KEY]

export const usePromoAction = <T, R>(send: (payload: T) => Promise<R>, onSuccess?: (result: R) => void) => useChangingMutation(PROMO_CHANGES, send, onSuccess)
