import type { Unit } from '../utils/unit'
import { useFlexParams } from './flexParams'

/** Master units (kg, gram, liter, ...), shared by every business; kept in flex params */
const UNIT_TYPE_PARAM = 'UNIT'

export function useUnits() {
  const { data, isLoading, isError } = useFlexParams({
    filter: [
      { key: 'type_param', operator: 'equal', value: UNIT_TYPE_PARAM },
      { key: 'active', operator: 'equal', value: true },
    ],
    sort: 'value_param',
    order: 'asc',
    limit: 100,
  })
  return { units: (data?.data ?? []) as unknown as Unit[], isLoading, isError }
}
