import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { buildListQueryParams, type ListQueryParams } from '../lib/queryFilter'
import type { BriefAssetKind, MarketingBrief, MarketingBriefAsset } from '../pages/pemasaran/types'

export const MARKETING_BRIEF_QUERY_KEY = ['marketing-briefs']

export type MarketingBriefColumn = 'id' | 'brand_name' | 'version' | 'is_active' | 'created_at' | 'updated_at'

export type MarketingBriefListResponse = {
  status: string
  message: string
  /** Counted over every brief of the branch, without the active filters */
  count_total: number
  count_active: number
  data: MarketingBrief[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export type MarketingBriefListQuery = ListQueryParams<MarketingBriefColumn> & {
  /** Case-insensitive search on the brand name */
  search?: string
  /** Only briefs of this branch */
  company_id: string
}

export async function getMarketingBriefs({ search, company_id, ...rest }: MarketingBriefListQuery) {
  const params = buildListQueryParams(rest)
  params.company_id = company_id
  if (search) params.search = search

  const { data } = await api.get<MarketingBriefListResponse>('/marketing-briefs', { params })
  return data
}

export const marketingBriefsOptions = (query: MarketingBriefListQuery) =>
  queryOptions({
    queryKey: [...MARKETING_BRIEF_QUERY_KEY, query],
    queryFn: () => getMarketingBriefs(query),
  })

export function useMarketingBriefs(query: MarketingBriefListQuery) {
  return useQuery(marketingBriefsOptions(query))
}

type ApiResponse<T> = { status: string; message: string; data: T }

/** Lists are arrays of text; a field left out keeps its saved value on update */
export type MarketingBriefPayload = {
  brand_name: string
  description: string
  target_audience: string
  brand_colors: string[]
  hashtags: string[]
  notes: string
  is_active: boolean
  /** Branch of a new brief; cannot be changed afterwards */
  company_id?: string
}

export async function createMarketingBrief(payload: MarketingBriefPayload) {
  const { data } = await api.post<ApiResponse<MarketingBrief>>('/marketing-briefs', payload)
  return data
}

export async function updateMarketingBrief({ id, ...payload }: Partial<MarketingBriefPayload> & { id: string }) {
  const { data } = await api.put<ApiResponse<MarketingBrief>>(`/marketing-briefs/${id}`, payload)
  return data
}

export async function deleteMarketingBrief(id: string) {
  const { data } = await api.delete<ApiResponse<null>>(`/marketing-briefs/${id}`)
  return data
}

/** A new asset needs an image file, or a product whose photo it uses */
export type CreateBriefAssetPayload = {
  briefId: string
  kind: BriefAssetKind
  name?: string
  product_id?: string
  file?: File
}

export async function createBriefAsset({ briefId, kind, name, product_id, file }: CreateBriefAssetPayload) {
  const formData = new FormData()
  formData.append('kind', kind)
  if (name) formData.append('name', name)
  if (product_id) formData.append('product_id', product_id)
  if (file) formData.append('file', file)

  const { data } = await api.post<ApiResponse<MarketingBriefAsset>>(`/marketing-briefs/${briefId}/assets`, formData, {
    timeout: 60000,
  })
  return data
}

export async function deleteBriefAsset({ briefId, assetId }: { briefId: string; assetId: string }) {
  const { data } = await api.delete<ApiResponse<null>>(`/marketing-briefs/${briefId}/assets/${assetId}`)
  return data
}

export type SaveMarketingBriefInput = {
  /** undefined = create a new brief */
  id?: string
  payload: MarketingBriefPayload
  newAssets: Omit<CreateBriefAssetPayload, 'briefId'>[]
  removedAssetIds: string[]
}

/**
 * Saves the brief, then applies the asset changes made in the form (assets need the brief's id,
 * so a new brief is created first). An asset that fails does not undo the saved brief: it is reported
 * in failedAssets, so saving again cannot create the brief twice.
 */
export function useSaveMarketingBrief() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload, newAssets, removedAssetIds }: SaveMarketingBriefInput) => {
      const { data: brief } = id ? await updateMarketingBrief({ id, ...payload }) : await createMarketingBrief(payload)
      const failedAssets: string[] = []
      for (const assetId of removedAssetIds) {
        await deleteBriefAsset({ briefId: brief.id, assetId }).catch(() => failedAssets.push('hapus aset'))
      }
      for (const asset of newAssets) {
        await createBriefAsset({ briefId: brief.id, ...asset }).catch(() => failedAssets.push(asset.name || 'aset'))
      }
      return { brief, failedAssets }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: MARKETING_BRIEF_QUERY_KEY })
    },
  })
}

export function useToggleMarketingBrief() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) => updateMarketingBrief({ id, is_active }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MARKETING_BRIEF_QUERY_KEY })
    },
  })
}

export function useDeleteMarketingBrief() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteMarketingBrief,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MARKETING_BRIEF_QUERY_KEY })
    },
  })
}
