import { useFlexParams } from './flexParams'

/** Master data, shared by every business, of what Midtrans supports for a payment method */
export type PaymentProviderType = 'VA_BANK' | 'EWALLET'

export function usePaymentProviders(type: PaymentProviderType) {
  const { data } = useFlexParams({
    filter: [
      { key: 'type_param', operator: 'equal', value: type },
      { key: 'active', operator: 'equal', value: true },
    ],
    sort: 'value_param',
    order: 'asc',
    limit: 100,
  })
  return data?.data ?? []
}
