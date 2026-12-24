import { useMutation } from '@tanstack/react-query'
import { useOwnerId } from '../hooks/useOwnerId'
import { api } from '../lib/axios'
import { useTrackStartedCopy } from './copyJob'
import { useFlexParams, type FlexParam } from './flexParams'

const PRODUCT_CATEGORY_TYPE_PARAM = 'CATEGORY_OWNER'

export type ProductCategory = FlexParam

export type ProductCategoryOption = {
  value: string
  label: string
}

/** Product categories of one branch, A to Z */
export function useProductCategories(branchId: string | null): { categories: ProductCategory[]; isLoading: boolean } {
  const ownerId = useOwnerId()
  // GET /flex-params does not limit results per owner, so without owner_id other owners' categories show up too
  const { data, isLoading } = useFlexParams(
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
  return { categories: data?.data ?? [], isLoading }
}

/** The same categories as dropdown options: value is the category id, label is its name. */
export const useProductCategoryOptions = (branchId: string | null): ProductCategoryOption[] =>
  useProductCategories(branchId).categories.map((category) => ({ value: category.id, label: category.value_param }))

export type CopyCategoriesPayload = {
  from_company_id: string
  /** Target branches */
  company_ids: string[]
  /** Left out: every category of the source branch */
  category_ids?: string[]
  /** true: categories the branch already has get the source's name, description and icon; else they are skipped */
  update_existing: boolean
}

/** Only waits until the server has accepted it; the copy itself is followed through useRunningCopies */
export function useCopyCategories() {
  const trackStartedCopy = useTrackStartedCopy()

  return useMutation({
    mutationFn: async (payload: CopyCategoriesPayload) =>
      (await api.post<{ data: { id: string } }>('/flex-params/categories/copy', payload)).data.data,
    onSuccess: ({ id }) => trackStartedCopy({ id, kind: 'CATEGORY' }),
  })
}
