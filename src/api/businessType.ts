import { useFlexParams } from './flexParams'

/** What a branch does (UMKM, Supply Chain, Keduanya); master data shared by every business, kept in flex params */
const BUSINESS_TYPE_PARAM = 'BUSINESS_TYPE'

/** The first one is the default of a new branch */
export function useBusinessTypes() {
  const { data, isLoading } = useFlexParams({
    filter: [
      { key: 'type_param', operator: 'equal', value: BUSINESS_TYPE_PARAM },
      { key: 'active', operator: 'equal', value: true },
    ],
    sort: 'created_at',
    order: 'asc',
    limit: 100,
  })
  return { businessTypes: data?.data ?? [], isLoading }
}
