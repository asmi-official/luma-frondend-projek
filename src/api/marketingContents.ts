import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import type { ContentCategory, ContentMediaType, MarketingContent, MarketingContentStatus, SceneMusicLevel, StoryTemplate } from '../pages/pemasaran/types'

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

export async function getContentCategories(companyId: string) {
  const { data } = await api.get<ContentCategoryListResponse>('/marketing-content-categories', {
    params: { company_id: companyId },
  })
  return data
}

/** Luma's own categories and those of one branch */
export function useContentCategories(companyId: string) {
  return useQuery({ queryKey: [...CONTENT_CATEGORY_QUERY_KEY, companyId], queryFn: () => getContentCategories(companyId) })
}

/** company_id: the branch of a new category; cannot be changed afterwards */
export type ContentCategoryPayload = { name: string; description: string; active?: boolean; company_id?: string }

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
  /** Counted over every content of the branch, without the active filters */
  count_by_status: Partial<Record<MarketingContentStatus, number>>
  data: MarketingContent[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export type MarketingContentListQuery = {
  /** Only contents of this branch */
  company_id: string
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

export const marketingContentsOptions = (query: MarketingContentListQuery) =>
  queryOptions({
    queryKey: [...MARKETING_CONTENT_QUERY_KEY, query],
    queryFn: () => getMarketingContents(query),
    refetchInterval: (state) => (state.state.data?.data.some((content) => isRunning(content.status) && !content.is_manual) ? POLL_INTERVAL_MS : false),
  })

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
  /** carousel only */
  slide_count: number | null
  /** video only: 8 to 60 */
  duration_sec: number | null
  story_template: StoryTemplate | null
  with_text_overlay: boolean
  with_music: boolean
  mcp_connection_id: string | null
  is_manual: boolean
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

/** feed = a post (several images become a carousel); story = one Story per image */
export type UploadPlacement = 'feed' | 'story'

export type UploadContentPayload = {
  company_id: string
  placement: UploadPlacement
  /** In posting order */
  images: File[]
  account_ids: string[]
  caption: string
  /** null = posted right away */
  publish_at: string | null
}

export async function uploadContent({ images, account_ids, publish_at, ...fields }: UploadContentPayload) {
  const formData = new FormData()
  for (const [key, value] of Object.entries(fields)) formData.append(key, value)
  for (const id of account_ids) formData.append('account_ids[]', id)
  if (publish_at) formData.append('publish_at', publish_at)
  for (const image of images) formData.append('images', image)
  // up to 100 MB from a phone connection
  const { data } = await api.post<ApiResponse<MarketingContent[]>>('/marketing-contents/upload', formData, { timeout: 300000 })
  return data
}

export function useUploadContent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: uploadContent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MARKETING_CONTENT_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ['marketing-publications'] })
    },
  })
}

type ContentAction =
  | { action: 'caption'; id: string; caption: string }
  | { action: 'approve' | 'reject' | 'delete'; id: string }
  | { action: 'regenerate'; id: string; prompt?: string }
  /** video and carousel: make only the failed / missing scenes or slides */
  | { action: 'resume'; id: string }
  /** video: new on-screen text or backsound level only re-joins; a new dialog remakes that scene's clip */
  | { action: 'scene-update'; id: string; sceneId: string; on_screen_text?: string; dialog?: string; music_level?: SceneMusicLevel }
  | { action: 'scene-regenerate'; id: string; sceneId: string }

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
    case 'resume':
      return (await api.post<ApiResponse<MarketingContent>>(`/marketing-contents/${input.id}/resume`)).data
    case 'scene-update':
      return (
        await api.put<ApiResponse<MarketingContent>>(`/marketing-contents/${input.id}/scenes/${input.sceneId}`, {
          on_screen_text: input.on_screen_text,
          dialog: input.dialog,
          music_level: input.music_level,
        })
      ).data
    case 'scene-regenerate':
      return (await api.post<ApiResponse<MarketingContent>>(`/marketing-contents/${input.id}/scenes/${input.sceneId}/regenerate`)).data
  }
}

export function useContentAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: runContentAction,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MARKETING_CONTENT_QUERY_KEY }),
  })
}
