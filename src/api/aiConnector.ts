import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import { runtimeEnv } from '../lib/runtimeEnv'

export const AI_CONNECTOR_QUERY_KEY = ['ai-connector']

export type AIAccountStatus = 'unchecked' | 'ok' | 'needs_login' | 'error'

/** A kind of AI service (e.g. Google Gemini); what it can make for Luma AI */
export type AIProvider = {
  id: string
  driver: string
  name: string
  enabled: boolean
  driver_info: {
    key: string
    name: string
    description: string
    auth: 'browser' | 'api_key'
    text: boolean
    image: boolean
    video: boolean
    /** e.g. a feature that is not ready yet */
    note?: string
  }
}

/** An account signed in at the provider. It lives in the middleware, so it is the same account as on the middleware web */
export type AIAccount = {
  id: string
  provider_id: string
  /** usually the account's email */
  name: string
  enabled: boolean
  status: AIAccountStatus
  last_error: string
  chats: number
  images: number
  videos: number
  last_used_at: string | null
  last_checked_at: string | null
  created_at: string
}

export type AIConnection = {
  provider: AIProvider
  accounts: AIAccount[]
}

/** The business's Middleware AI account, reached with the secret key stored for it */
export type MiddlewareConnection = {
  /** own = the Owner's middleware web account (pasted key), automatic = the account Luma made for the business */
  source: 'own' | 'automatic'
  /** start of the key, e.g. "msk_Ab12Cd34" */
  key_prefix: string
  /** false = the middleware no longer accepts the key (e.g. deleted on its Profile page) */
  connected: boolean
  last_error: string | null
  connected_by: string
  last_checked_at: string | null
}

export type AIConnectorStatus = {
  /** the backend has the middleware address */
  configured: boolean
  middleware: MiddlewareConnection | null
  /** the Owner's email already has a Middleware AI account, so Luma cannot make one: use that account's secret key */
  existing_account_email: string | null
  /** the sign-in browser on the server is running */
  login_available: boolean
  connections: AIConnection[]
}

/** Sign-in in a browser on the server; its screen is streamed over vnc_path (WebSocket with a one-time ticket) */
export type AILogin = {
  id: string
  vnc_path: string
  expires_at: string
  state: 'waiting' | 'saving' | 'saved' | 'failed'
  account?: AIAccount
  error?: string
}

type ApiResponse<T> = { status: string; message: string; data: T }

export async function getAIConnectorStatus() {
  const { data } = await api.get<ApiResponse<AIConnectorStatus>>('/ai-connector')
  return data
}

export function useAIConnectorStatus() {
  return useQuery({
    queryKey: AI_CONNECTOR_QUERY_KEY,
    queryFn: getAIConnectorStatus,
    // a 403 (not an Owner) or a missing setup will not fix itself by retrying
    retry: false,
  })
}

export async function startAILogin(payload: { provider_id: string } | { account_id: string }) {
  const { data } = await api.post<ApiResponse<AILogin>>('/ai-connector/login', payload, { timeout: 60000 })
  return data
}

export function useStartAILogin() {
  return useMutation({ mutationFn: startAILogin })
}

export async function getAILogin(id: string) {
  const { data } = await api.get<ApiResponse<AILogin>>(`/ai-connector/login/${id}`)
  return data
}

/** Polls a sign-in until the server has saved the account (or failed) */
export function useAILogin(id: string | undefined) {
  return useQuery({
    queryKey: [...AI_CONNECTOR_QUERY_KEY, 'login', id],
    queryFn: () => getAILogin(id!),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const state = query.state.data?.data.state
      return state === 'saved' || state === 'failed' ? false : 2000
    },
  })
}

/** Closes the sign-in window without saving. Fire-and-forget: the server also drops it after 15 minutes */
export function cancelAILogin(id: string) {
  void api.delete(`/ai-connector/login/${id}`).catch(() => undefined)
}

/** Connects a service that uses an API key, or replaces its key; a rejected key is not saved */
export async function saveAIKey(payload: { provider_id: string; api_key: string }) {
  const { data } = await api.put<ApiResponse<AIAccount>>('/ai-connector/api-key', payload, { timeout: 60000 })
  return data
}

export function useSaveAIKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveAIKey,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AI_CONNECTOR_QUERY_KEY })
    },
  })
}

export async function checkAIAccount(id: string) {
  const { data } = await api.post<ApiResponse<AIAccount>>(`/ai-connector/accounts/${id}/check`, null, { timeout: 60000 })
  return data
}

export function useCheckAIAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: checkAIAccount,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: AI_CONNECTOR_QUERY_KEY })
    },
  })
}

export async function disconnectAIAccount(id: string) {
  const { data } = await api.delete<ApiResponse<null>>(`/ai-connector/accounts/${id}`)
  return data
}

export function useDisconnectAIAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: disconnectAIAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AI_CONNECTOR_QUERY_KEY })
    },
  })
}

/** Connects (or replaces) the business's Middleware AI account; the backend tests the key before saving it */
export async function saveMiddlewareKey(apiKey: string) {
  const { data } = await api.put<ApiResponse<MiddlewareConnection>>('/ai-connector/middleware-key', { api_key: apiKey }, { timeout: 30000 })
  return data
}

export function useSaveMiddlewareKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveMiddlewareKey,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AI_CONNECTOR_QUERY_KEY })
    },
  })
}

export async function deleteMiddlewareKey() {
  const { data } = await api.delete<ApiResponse<null>>('/ai-connector/middleware-key')
  return data
}

export function useDeleteMiddlewareKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteMiddlewareKey,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AI_CONNECTOR_QUERY_KEY })
    },
  })
}

/** Web address of Middleware AI, where the Owner signs in and creates the secret key (optional) */
export const MIDDLEWARE_WEB_URL = runtimeEnv('VITE_MIDDLEWARE_WEB_URL')?.replace(/\/+$/, '') || null

/** WebSocket URL of the sign-in screen, on the same host as the API */
export function aiLoginScreenUrl(vncPath: string) {
  const base = new URL(api.defaults.baseURL ?? '/api', window.location.origin)
  const url = new URL(vncPath, base.origin)
  url.protocol = base.protocol === 'https:' ? 'wss:' : 'ws:'
  return url.toString()
}

/** First field message, else the general message, from a failed API call */
export function getAIConnectorErrorMessage(error: unknown, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  if (!isAxiosError(error)) return fallback
  const data = error.response?.data as { message?: string; errors?: { message: string }[] } | undefined
  return data?.errors?.[0]?.message ?? data?.message ?? fallback
}
