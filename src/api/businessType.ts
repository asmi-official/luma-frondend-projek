import { useFlexParams, type FlexParam } from './flexParams'

/** What a branch does (Layanan & Penjualan, Supply Chain, Keduanya); master data shared by every business, kept in flex params */
const BUSINESS_TYPE_PARAM = 'BUSINESS_TYPE'

/** Name of the type that only supplies other businesses, and of the one that does both; kept in step with the backend */
const SUPPLY_ONLY = 'Supply Chain'
const BOTH = 'Keduanya'

/** direct: Kasir and QR menu; supply: bulk orders of other businesses */
export type Selling = { direct: boolean; supply: boolean }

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
  const businessTypes = data?.data ?? []
  const nameOf = (id: string) => businessTypes.find((type) => type.id === id)?.value_param
  return { businessTypes, isLoading, nameOf, suppliesBulk: (id: string) => [SUPPLY_ONLY, BOTH].includes(nameOf(id) ?? '') }
}

/** How a branch sells; null while loading */
export function useBranchSelling(businessTypeId: string | undefined): Selling | null {
  const { isLoading, nameOf, suppliesBulk } = useBusinessTypes()
  if (isLoading || !businessTypeId) return null
  return { direct: nameOf(businessTypeId) !== SUPPLY_ONLY, supply: suppliesBulk(businessTypeId) }
}

export const toBusinessTypeOption = (type: FlexParam) => ({
  value: type.id,
  label: type.value_param,
  description: type.description ?? undefined,
})
