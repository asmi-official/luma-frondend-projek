import { useOwnerId } from '../hooks/useOwnerId'
import { useFlexParams } from './flexParams'

const PRODUCT_CATEGORY_TYPE_PARAM = 'CATEGORY_OWNER'

export type ProductCategoryOption = {
  value: string
  label: string
}

/** Product categories of one branch as dropdown options: value is the category id, label is its name. */
export function useProductCategoryOptions(branchId: string | null): ProductCategoryOption[] {
  const ownerId = useOwnerId()
  // GET /flex-params does not limit results per owner, so without owner_id other owners' categories show up too
  const { data } = useFlexParams(
    {
      filter: [
        { key: 'type_param', operator: 'equal', value: PRODUCT_CATEGORY_TYPE_PARAM },
        { key: 'owner_id', operator: 'equal', value: ownerId ?? '' },
        { key: 'company_id', operator: 'equal', value: branchId ?? '' },
      ],
      sort: 'value_param',
      order: 'asc',
      limit: 100,
    },
    { enabled: Boolean(ownerId && branchId) },
  )

  return (data?.data ?? []).map((category) => ({
    value: category.id,
    label: category.value_param,
  }))
}
