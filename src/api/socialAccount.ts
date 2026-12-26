import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { buildListQueryParams, type ListQueryParams } from '../lib/queryFilter'
import type { PublishMode, SocialAccount, SocialPlatformOption } from '../pages/pemasaran/types'

export const SOCIAL_ACCOUNT_QUERY_KEY = ['marketing-social-accounts']

// Connecting with a token makes the backend test it against the platform first, which can take a while
const CONNECTION_TIMEOUT_MS = 30000

export type SocialAccountColumn =
  | 'id'
  | 'platform_id'
  | 'account_name'
  | 'username'
  | 'publish_mode'
  | 'status'
  | 'is_active'
  | 'token_expires_at'
  | 'last_checked_at'
  | 'created_at'
  | 'updated_at'

export type SocialAccountListResponse = {
  status: string
  message: string
  /** Counted over every account of the branch, without the active filters: platform id -> number of accounts */
  count_by_platform: Record<string, number>
  /** Accounts whose status is not connected */
  count_needs_attention: number
  data: SocialAccount[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export type SocialAccountListQuery = ListQueryParams<SocialAccountColumn> & {
  /** Case-insensitive search on account name and username */
  search?: string
  /** Only accounts of this branch */
  company_id: string
}

export async function getSocialAccounts({ search, company_id, ...rest }: SocialAccountListQuery) {
  const params = buildListQueryParams(rest)
  params.company_id = company_id
  if (search) params.search = search

  const { data } = await api.get<SocialAccountListResponse>('/marketing-social-accounts', { params })
  return data
}

export const socialAccountsOptions = (query: SocialAccountListQuery) =>
  queryOptions({
    queryKey: [...SOCIAL_ACCOUNT_QUERY_KEY, query],
    queryFn: () => getSocialAccounts(query),
  })

export function useSocialAccounts(query: SocialAccountListQuery) {
  return useQuery(socialAccountsOptions(query))
}

type SocialAccountResponse = {
  status: string
  message: string
  data: SocialAccount
}

/**
 * api    → access_token is required and tested against the platform before saving
 * manual → no token, account_name is required
 */
export type CreateSocialAccountPayload = {
  /** Branch that owns the account; cannot be changed afterwards */
  company_id: string
  platform_id: string
  publish_mode: PublishMode
  access_token?: string
  refresh_token?: string
  /** ISO 8601 */
  token_expires_at?: string
  account_name?: string
  username?: string
  is_active?: boolean
}

/** A token left out (or empty) keeps the stored one */
export type UpdateSocialAccountPayload = Partial<Omit<CreateSocialAccountPayload, 'platform_id' | 'company_id'>> & { id: string }

export async function createSocialAccount(payload: CreateSocialAccountPayload) {
  const { data } = await api.post<SocialAccountResponse>('/marketing-social-accounts', payload, {
    timeout: CONNECTION_TIMEOUT_MS,
  })
  return data
}

export async function updateSocialAccount({ id, ...payload }: UpdateSocialAccountPayload) {
  const { data } = await api.put<SocialAccountResponse>(`/marketing-social-accounts/${id}`, payload, {
    timeout: CONNECTION_TIMEOUT_MS,
  })
  return data
}

export async function deleteSocialAccount(id: string) {
  const { data } = await api.delete<{ status: string; message: string }>(`/marketing-social-accounts/${id}`)
  return data
}

/** Tests a saved account's token again; a failed check is saved too (status expired + last_error), not thrown */
export async function checkSocialAccount(id: string) {
  const { data } = await api.post<SocialAccountResponse>(`/marketing-social-accounts/${id}/check`, undefined, {
    timeout: CONNECTION_TIMEOUT_MS,
  })
  return data
}

export function useCreateSocialAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createSocialAccount,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SOCIAL_ACCOUNT_QUERY_KEY }),
  })
}

export function useUpdateSocialAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateSocialAccount,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SOCIAL_ACCOUNT_QUERY_KEY }),
  })
}

export function useDeleteSocialAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteSocialAccount,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SOCIAL_ACCOUNT_QUERY_KEY }),
  })
}

export function useCheckSocialAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: checkSocialAccount,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SOCIAL_ACCOUNT_QUERY_KEY }),
  })
}

/** Active platforms (flex_params SOCIAL_PLATFORMS) with can_connect / can_auto_post from the backend */
export async function getSocialPlatforms() {
  const { data } = await api.get<{ status: string; message: string; data: SocialPlatformOption[] }>(
    '/marketing-social-accounts/platforms',
  )
  return data
}

export function useSocialPlatforms() {
  return useQuery({
    queryKey: [...SOCIAL_ACCOUNT_QUERY_KEY, 'platforms'],
    queryFn: getSocialPlatforms,
  })
}

/** URL of the platform's own sign-in page; opened in a popup, it comes back to the backend and saves the account */
export async function startSocialOAuth(platformId: string, companyId: string) {
  const { data } = await api.get<{ status: string; message: string; data: { url: string } }>(
    `/marketing-social-accounts/oauth/${platformId}/start`,
    { params: { company_id: companyId } },
  )
  return data.data.url
}

