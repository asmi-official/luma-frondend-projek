import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import type { AudienceAccount, AudiencePost, ContentMediaType } from '../pages/pemasaran/types'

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

/** Contents uploaded by the business itself have no category */
export const NO_CATEGORY = 'none'

export type AudiencePostQuery = {
  company_id: string
  /** left out = every account of the branch */
  social_account_id?: string
  /** Looked up in the caption */
  search?: string
  /** a category id, or NO_CATEGORY */
  category_id?: string
  media_type?: ContentMediaType
  page: number
  limit: number
}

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

/** Fails only when no account could be refreshed, e.g. one that was refreshed a minute ago does not stop the others */
async function refreshAudiences(accountIds: string[]) {
  const results = await Promise.allSettled(accountIds.map(refreshAudience))
  const failed = results.find((result) => result.status === 'rejected')
  if (failed && results.every((result) => result.status === 'rejected')) throw failed.reason
}

export function useRefreshAudience() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: refreshAudiences,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MARKETING_AUDIENCE_QUERY_KEY }),
  })
}
