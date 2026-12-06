import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import type { ContentCategory, ContentMediaType, MarketingContent, MarketingContentStatus } from '../pages/pemasaran/types'

export const MARKETING_CONTENT_QUERY_KEY = ['marketing-contents']
export const CONTENT_CATEGORY_QUERY_KEY = ['marketing-content-categories']

type ApiResponse<T> = { status: string; message: string; data: T }

/** While the AI works on a content it is polled, so the card updates by itself */
const POLL_INTERVAL_MS = 5000
const isRunning = (status: MarketingContentStatus) => status === 'queued' || status === 'generating'

// ---------- categories ----------

export type ContentCategoryListResponse = ApiResponse<ContentCategory[]> & {
  /** Owner, or a role given the "Kategori Konten" menu: may type a new category and edit the business's own */
  can_manage: boolean
}

export async function getContentCategories() {
  const { data } = await api.get<ContentCategoryListResponse>('/marketing-content-categories')
  return data
}

export function useContentCategories() {
  return useQuery({ queryKey: CONTENT_CATEGORY_QUERY_KEY, queryFn: getContentCategories })
}

export type ContentCategoryPayload = { name: string; description: string; active?: boolean }

export async function saveContentCategory({ id, ...payload }: ContentCategoryPayload & { id?: string }) {
  const { data } = id
    ? await api.put<ApiResponse<ContentCategory>>(`/marketing-content-categories/${id}`, payload)
    : await api.post<ApiResponse<ContentCategory>>('/marketing-content-categories', payload)
  return data
}

export function useSaveContentCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveContentCategory,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CONTENT_CATEGORY_QUERY_KEY }),
  })
}

export async function deleteContentCategory(id: string) {
  const { data } = await api.delete<ApiResponse<null>>(`/marketing-content-categories/${id}`)
  return data
}

export function useDeleteContentCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteContentCategory,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CONTENT_CATEGORY_QUERY_KEY }),
  })
}

// ---------- contents ----------

export type MarketingContentListResponse = {
  status: string
  message: string
  /** Counted over every content of the business, without the active filters */
  count_by_status: Partial<Record<MarketingContentStatus, number>>
  data: MarketingContent[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export type MarketingContentListQuery = {
  /** one status, or several separated by commas */
  status?: string
  schedule_id?: string
  platform_id?: string
  category_id?: string
  page?: number
  limit?: number
}

export async function getMarketingContents(query: MarketingContentListQuery) {
  const { data } = await api.get<MarketingContentListResponse>('/marketing-contents', { params: query })
  return data
}

export function useMarketingContents(query: MarketingContentListQuery) {
  return useQuery({
    queryKey: [...MARKETING_CONTENT_QUERY_KEY, query],
    queryFn: () => getMarketingContents(query),
    refetchInterval: (state) => (state.state.data?.data.some((content) => isRunning(content.status)) ? POLL_INTERVAL_MS : false),
  })
}

/**
 * Buat Konten without a schedule: one content per platform of the chosen accounts. Pick a category (category_id) or
 * type a new one (category_name); empty prompt = the AI picks an idea; publish_at null = posted as soon as it is made.
 */
export type GenerateContentPayload = {
  brief_id: string
  account_ids: string[]
  category_id?: string
  category_name?: string
  prompt: string
  reference_asset_ids: string[]
  publish_at: string | null
  media_type: ContentMediaType
  /** video only: 8, 16 or 24 */
  duration_sec: number | null
}

export async function generateContent(payload: GenerateContentPayload) {
  const { data } = await api.post<ApiResponse<MarketingContent[]>>('/marketing-contents/generate', payload, { timeout: 30000 })
  return data
}

export function useGenerateContent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: generateContent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MARKETING_CONTENT_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ['marketing-publications'] })
      // a typed category is saved as a new one of the business
      queryClient.invalidateQueries({ queryKey: CONTENT_CATEGORY_QUERY_KEY })
    },
  })
}

type ContentAction =
  | { action: 'caption'; id: string; caption: string }
  | { action: 'approve' | 'reject' | 'delete'; id: string }
  | { action: 'regenerate'; id: string; prompt?: string }

export async function runContentAction(input: ContentAction) {
  switch (input.action) {
    case 'caption':
      return (await api.put<ApiResponse<MarketingContent>>(`/marketing-contents/${input.id}`, { caption: input.caption })).data
    case 'approve':
    case 'reject':
      return (await api.post<ApiResponse<MarketingContent>>(`/marketing-contents/${input.id}/${input.action}`)).data
    case 'regenerate':
      return (await api.post<ApiResponse<MarketingContent>>(`/marketing-contents/${input.id}/regenerate`, { prompt: input.prompt })).data
    case 'delete':
      return (await api.delete<ApiResponse<null>>(`/marketing-contents/${input.id}`)).data
  }
}

export function useContentAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: runContentAction,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MARKETING_CONTENT_QUERY_KEY }),
  })
}
