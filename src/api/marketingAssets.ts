import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import type { MarketingAsset, MarketingAssetFolder, MarketingAssetMediaType } from '../pages/pemasaran/types'

export const MARKETING_ASSET_FOLDER_QUERY_KEY = ['marketing-asset-folders']
export const MARKETING_ASSET_QUERY_KEY = ['marketing-assets']

type ApiResponse<T> = { status: string; message: string; data: T }

// ---------- folders ----------

export async function getAssetFolders(companyId: string) {
  const { data } = await api.get<ApiResponse<MarketingAssetFolder[]>>('/marketing-asset-folders', {
    params: { company_id: companyId },
  })
  return data
}

/** Folders of one branch */
export function useAssetFolders(companyId: string) {
  return useQuery({ queryKey: [...MARKETING_ASSET_FOLDER_QUERY_KEY, companyId], queryFn: () => getAssetFolders(companyId) })
}

/** companyId: the branch of a new folder; it cannot be moved afterwards */
export async function saveAssetFolder({ id, name, companyId }: { id?: string; name: string; companyId: string }) {
  const { data } = id
    ? await api.put<ApiResponse<MarketingAssetFolder>>(`/marketing-asset-folders/${id}`, { name })
    : await api.post<ApiResponse<MarketingAssetFolder>>('/marketing-asset-folders', { name, company_id: companyId })
  return data
}

export function useSaveAssetFolder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveAssetFolder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MARKETING_ASSET_FOLDER_QUERY_KEY }),
  })
}

export async function deleteAssetFolder(id: string) {
  const { data } = await api.delete<ApiResponse<null>>(`/marketing-asset-folders/${id}`)
  return data
}

export function useDeleteAssetFolder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteAssetFolder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MARKETING_ASSET_FOLDER_QUERY_KEY }),
  })
}

// ---------- assets ----------

export type MarketingAssetListResponse = {
  status: string
  message: string
  data: MarketingAsset[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export type MarketingAssetListQuery = {
  folder_id?: string
  media_type?: MarketingAssetMediaType
  /** case-insensitive search on the asset name */
  search?: string
  page?: number
  limit?: number
}

export async function getAssets(query: MarketingAssetListQuery) {
  const { data } = await api.get<MarketingAssetListResponse>('/marketing-assets', { params: query })
  return data
}

export const assetsOptions = (query: MarketingAssetListQuery, options?: { enabled?: boolean }) =>
  queryOptions({
    queryKey: [...MARKETING_ASSET_QUERY_KEY, query],
    queryFn: () => getAssets(query),
    enabled: options?.enabled ?? true,
  })

export function useAssets(query: MarketingAssetListQuery, options?: { enabled?: boolean }) {
  return useQuery(assetsOptions(query, options))
}

/** A video is sent with a frame of it (thumbnail): the preview, and what the AI sees when it is a reference */
export async function uploadAsset({ folderId, file, thumbnail }: { folderId: string; file: File; thumbnail?: Blob | null }) {
  const formData = new FormData()
  formData.append('folder_id', folderId)
  formData.append('file', file)
  if (thumbnail) formData.append('thumbnail', thumbnail, 'thumbnail.jpg')

  const { data } = await api.post<ApiResponse<MarketingAsset>>('/marketing-assets', formData, { timeout: 300000 })
  return data
}

export function useUploadAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: uploadAsset,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: MARKETING_ASSET_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: MARKETING_ASSET_FOLDER_QUERY_KEY })
    },
  })
}

/** Rename, or move to another folder (folder_id) */
export async function updateAsset({ id, ...payload }: { id: string; name?: string; folder_id?: string }) {
  const { data } = await api.put<ApiResponse<MarketingAsset>>(`/marketing-assets/${id}`, payload)
  return data
}

export function useUpdateAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateAsset,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MARKETING_ASSET_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: MARKETING_ASSET_FOLDER_QUERY_KEY })
    },
  })
}

export async function deleteAsset(id: string) {
  const { data } = await api.delete<ApiResponse<null>>(`/marketing-assets/${id}`)
  return data
}

export function useDeleteAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteAsset,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MARKETING_ASSET_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: MARKETING_ASSET_FOLDER_QUERY_KEY })
    },
  })
}
