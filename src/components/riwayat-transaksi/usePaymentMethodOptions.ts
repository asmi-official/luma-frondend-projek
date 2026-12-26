import { useFlexParams } from '../../api/flexParams'
import type { FilterDropdownOption } from '../global/FilterDropdown'
import { PAYMENT_METHOD_LABELS, toPaymentMethod, type PaymentMethod } from '../../pages/kasir/types'
import { METHOD_NAMES } from '../../pages/riwayat-transaksi/types'

const LUMA_METHODS = (Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((method) => ({
  value: METHOD_NAMES[method],
  label: PAYMENT_METHOD_LABELS[method],
}))

/** Every payment method in the master data, by the name the API filters on; switched off ones too, for older sales */
export function usePaymentMethodOptions(): FilterDropdownOption<string>[] {
  const { data } = useFlexParams({
    filter: [{ key: 'type_param', operator: 'equal', value: 'PAYMENT_METHODS' }],
    sort: 'value_param',
    order: 'asc',
    limit: 100,
  })
  const otherNames = (data?.data ?? []).map((param) => param.value_param.trim()).filter((name) => !toPaymentMethod(name))

  return [...LUMA_METHODS, ...[...new Set(otherNames)].map((name) => ({ value: name, label: name }))]
}
