import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import type { AudienceAccount, AudiencePost } from '../pages/pemasaran/types'

const MARKETING_AUDIENCE_QUERY_KEY = ['marketing-audience']

// The backend asks the platform again for the account and its latest posts, which can take a while
const REFRESH_TIMEOUT_MS = 90000

type ApiResponse<T> = { status: string; message: string; data: T }

export type AudiencePostListResponse = ApiResponse<AudiencePost[]> & {
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export async function getAudienceAccounts(companyId: string) {
  const { data } = await api.get<ApiResponse<AudienceAccount[]>>('/marketing-audience', { params: { company_id: companyId } })
  return data.data
}

export function useAudienceAccounts(companyId: string) {
  return useQuery({ queryKey: [...MARKETING_AUDIENCE_QUERY_KEY, 'accounts', companyId], queryFn: () => getAudienceAccounts(companyId) })
}

export type AudiencePostQuery = { company_id: string; social_account_id: string; page: number; limit: number }

export async function getAudiencePosts(query: AudiencePostQuery) {
  const { data } = await api.get<AudiencePostListResponse>('/marketing-audience/posts', { params: query })
  return data
}

export const audiencePostsOptions = (query: AudiencePostQuery) =>
  queryOptions({ queryKey: [...MARKETING_AUDIENCE_QUERY_KEY, 'posts', query], queryFn: () => getAudiencePosts(query) })

export async function refreshAudience(accountId: string) {
  const { data } = await api.post<ApiResponse<AudienceAccount>>(`/marketing-audience/${accountId}/refresh`, undefined, {
    timeout: REFRESH_TIMEOUT_MS,
  })
  return data.data
}

export function useRefreshAudience() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: refreshAudience,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MARKETING_AUDIENCE_QUERY_KEY }),
  })
}
