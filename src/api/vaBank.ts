import { useFlexParams } from './flexParams'

/** Banks Midtrans has a virtual account for, with their logos; master data shared by every business */
const VA_BANK_TYPE_PARAM = 'VA_BANK'

export function useVaBanks() {
  const { data } = useFlexParams({
    filter: [
      { key: 'type_param', operator: 'equal', value: VA_BANK_TYPE_PARAM },
      { key: 'active', operator: 'equal', value: true },
    ],
    sort: 'value_param',
    order: 'asc',
    limit: 100,
  })
  return data?.data ?? []
}
