import { useOwnerId } from '../hooks/useOwnerId'
import { useFlexParams } from './flexParams'

const PRODUCT_CATEGORY_TYPE_PARAM = 'CATEGORY_OWNER'

export type ProductCategoryOption = {
  value: string
  label: string
}

/** The logged-in owner's product categories as dropdown options: value is the category id, label is its name. */
export function useProductCategoryOptions(): ProductCategoryOption[] {
  const ownerId = useOwnerId()
  // GET /flex-params does not limit results per owner, so without owner_id other owners' categories show up too
  const { data } = useFlexParams(
    {
      filter: [
        { key: 'type_param', operator: 'equal', value: PRODUCT_CATEGORY_TYPE_PARAM },
        { key: 'owner_id', operator: 'equal', value: ownerId ?? '' },
      ],
      sort: 'value_param',
      order: 'asc',
      limit: 100,
    },
    { enabled: Boolean(ownerId) },
  )

  return (data?.data ?? []).map((category) => ({
    value: category.id,
    label: category.value_param,
  }))
}
