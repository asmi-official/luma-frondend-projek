import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useOwnerId } from '../hooks/useOwnerId'
import { api } from '../lib/axios'
import type { CopyToBranchResult } from '../lib/copyToBranch'
import { FLEX_PARAMS_QUERY_KEY, useFlexParams } from './flexParams'
import { PRODUCTS_QUERY_KEY } from './product'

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

export type CopyCategoriesPayload = {
  from_company_id: string
  /** Target branches */
  company_ids: string[]
  /** Left out: every category of the source branch */
  category_ids?: string[]
  /** true: categories the branch already has get the source's name, description and icon; else they are skipped */
  update_existing: boolean
}

export function useCopyCategories() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: CopyCategoriesPayload) => {
      const { data } = await api.post<{ data: CopyToBranchResult[] }>('/flex-params/categories/copy', payload)
      return data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FLEX_PARAMS_QUERY_KEY })
      // Products show the name of their category
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY })
    },
  })
}
