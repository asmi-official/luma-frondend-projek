import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { MARKETING_CONTENT_QUERY_KEY, CONTENT_CATEGORY_QUERY_KEY } from './marketingContents'
import type {
  ContentMediaType,
  MarketingPublication,
  MarketingSchedule,
  ScheduleRepeatType,
  StoryTemplate,
  TikTokCreator,
  TikTokPostOptions,
} from '../pages/pemasaran/types'

export const MARKETING_SCHEDULE_QUERY_KEY = ['marketing-schedules']
export const MARKETING_PUBLICATION_QUERY_KEY = ['marketing-publications']

type ApiResponse<T> = { status: string; message: string; data: T }

// ---------- schedules ----------

export type MarketingScheduleListResponse = {
  status: string
  message: string
  data: MarketingSchedule[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export async function getMarketingSchedules(companyId: string) {
  const { data } = await api.get<MarketingScheduleListResponse>('/marketing-schedules', {
    params: { page: 1, limit: 100, company_id: companyId },
  })
  return data
}

/** Schedules of one branch */
export function useMarketingSchedules(companyId: string) {
  return useQuery({ queryKey: [...MARKETING_SCHEDULE_QUERY_KEY, companyId], queryFn: () => getMarketingSchedules(companyId) })
}

/** The whole schedule is sent on update too. Categories are picked (category_id) or typed (category_name), and take turns each publishing day */
export type MarketingSchedulePayload = {
  name: string
  brief_id: string
  categories: { category_id?: string; category_name?: string }[]
  theme: string
  media_type: ContentMediaType
  /** carousel only */
  slide_count: number | null
  /** video only: 8 to 60 */
  duration_sec: number | null
  story_template: StoryTemplate | null
  with_text_overlay: boolean
  with_music: boolean
  prepare_weekly: boolean
  with_story: boolean
  /** carousel only */
  facebook_single_image: boolean
  mcp_connection_id: string | null
  is_manual: boolean
  repeat_type: ScheduleRepeatType
  days_of_week: number[]
  publish_times: string[]
  start_date: string
  end_date: string | null
  account_ids: string[]
  reference_asset_ids: string[]
  is_active: boolean
}

export async function saveMarketingSchedule({ id, ...payload }: MarketingSchedulePayload & { id?: string }) {
  const { data } = id
    ? await api.put<ApiResponse<MarketingSchedule>>(`/marketing-schedules/${id}`, payload)
    : await api.post<ApiResponse<MarketingSchedule>>('/marketing-schedules', payload)
  return data
}

const useInvalidateSchedules = () => {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: MARKETING_SCHEDULE_QUERY_KEY })
    queryClient.invalidateQueries({ queryKey: MARKETING_PUBLICATION_QUERY_KEY })
    queryClient.invalidateQueries({ queryKey: MARKETING_CONTENT_QUERY_KEY })
  }
}

export function useSaveMarketingSchedule() {
  const queryClient = useQueryClient()
  const invalidate = useInvalidateSchedules()
  return useMutation({
    mutationFn: saveMarketingSchedule,
    onSuccess: () => {
      invalidate()
      // a typed category is saved as a new one of the business
      queryClient.invalidateQueries({ queryKey: CONTENT_CATEGORY_QUERY_KEY })
    },
  })
}

export async function setMarketingScheduleActive({ id, is_active }: { id: string; is_active: boolean }) {
  const { data } = await api.patch<ApiResponse<MarketingSchedule>>(`/marketing-schedules/${id}/active`, { is_active })
  return data
}

export function useSetMarketingScheduleActive() {
  const invalidate = useInvalidateSchedules()
  return useMutation({ mutationFn: setMarketingScheduleActive, onSuccess: invalidate })
}

export async function deleteMarketingSchedule(id: string) {
  const { data } = await api.delete<ApiResponse<null>>(`/marketing-schedules/${id}`)
  return data
}

export function useDeleteMarketingSchedule() {
  const invalidate = useInvalidateSchedules()
  return useMutation({ mutationFn: deleteMarketingSchedule, onSuccess: invalidate })
}

// ---------- publications (calendar) ----------

/** from / to are ISO dates or times; at most ~2 months apart */
export type MarketingPublicationQuery = { company_id: string; from: string; to: string; schedule_id?: string }

/** Refreshed every 30 seconds so posts going out show up without reloading */
const PUBLICATION_POLL_MS = 30000

export async function getMarketingPublications(query: MarketingPublicationQuery) {
  const { data } = await api.get<ApiResponse<MarketingPublication[]>>('/marketing-publications', { params: query })
  return data
}

export function useMarketingPublications(query: MarketingPublicationQuery) {
  return useQuery({
    queryKey: [...MARKETING_PUBLICATION_QUERY_KEY, query],
    queryFn: () => getMarketingPublications(query),
    refetchInterval: PUBLICATION_POLL_MS,
  })
}

type PublicationAction =
  | { action: 'retry' | 'cancel'; id: string }
  | { action: 'mark-published'; id: string; permalink?: string }
  /** finished ones only (posted, failed, skipped, manual); the post on the platform itself is not removed */
  | { action: 'delete'; ids: string[] }

export async function runPublicationAction(input: PublicationAction) {
  if (input.action === 'delete') {
    const { data } = await api.post<ApiResponse<{ deleted: number }>>('/marketing-publications/delete', { ids: input.ids })
    return data
  }
  const body = input.action === 'mark-published' ? { permalink: input.permalink || null } : undefined
  const { data } = await api.post<ApiResponse<MarketingPublication>>(`/marketing-publications/${input.id}/${input.action}`, body)
  return data
}

export function usePublicationAction() {
  const invalidate = useInvalidateSchedules()
  return useMutation({ mutationFn: runPublicationAction, onSuccess: invalidate })
}

// ---------- TikTok ----------

/** Read again every time the form opens: TikTok requires the account's latest settings */
export function useTikTokCreator(publicationId: string) {
  return useQuery({
    queryKey: ['tiktok-creator', publicationId],
    queryFn: async () => (await api.get<ApiResponse<TikTokCreator>>(`/marketing-publications/${publicationId}/tiktok`)).data.data,
    gcTime: 0,
    retry: false,
  })
}

export function useSaveTikTokSettings() {
  const invalidate = useInvalidateSchedules()
  return useMutation({
    mutationFn: async ({ id, options }: { id: string; options: TikTokPostOptions }) =>
      (await api.put<ApiResponse<MarketingPublication>>(`/marketing-publications/${id}/tiktok`, options)).data,
    onSuccess: invalidate,
  })
}
