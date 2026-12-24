import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'

const API_KEYS_QUERY_KEY = ['api-keys']

export type ApiAccessLevel = 'read' | 'write'

/** A part of the data a key can open, e.g. Produk; some can only be read */
export type ApiModule = { key: string; label: string; writable: boolean }

/** An x-api-key the Owner made for an app outside Luma */
export type ApiKey = {
  id: string
  name: string
  /** start of the key, e.g. "luma_api_Ab12Cd3" */
  key_prefix: string
  access: {
    modules: Record<string, ApiAccessLevel>
    /** null = every branch */
    branch_ids: string[] | null
    /** opens the sample business instead of the Owner's own data */
    test?: boolean
  }
  last_used_at: string | null
  /** null = until it is revoked */
  expires_at: string | null
  created_at: string
}

export type ApiKeyStatus = { keys: ApiKey[]; modules: ApiModule[]; requests_per_minute: number }

export type CreateApiKeyPayload = {
  name: string
  modules: Record<string, ApiAccessLevel>
  branch_ids: string[] | null
  expires_in_days: number | null
  test: boolean
}

type ApiResponse<T> = { status: string; message: string; data: T }

export function useApiKeys() {
  return useQuery({
    queryKey: API_KEYS_QUERY_KEY,
    queryFn: async () => (await api.get<ApiResponse<ApiKeyStatus>>('/api-keys')).data.data,
  })
}

/** The full key is only in this answer; the backend keeps a hash of it */
export function useCreateApiKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateApiKeyPayload) =>
      (await api.post<ApiResponse<ApiKey & { key: string }>>('/api-keys', payload)).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: API_KEYS_QUERY_KEY }),
  })
}

export function useDeleteApiKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api-keys/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: API_KEYS_QUERY_KEY }),
  })
}

/** Puts the sample business of the test keys back to how it started */
export function useResetApiSandbox() {
  return useMutation({
    mutationFn: async () => {
      await api.post('/api-keys/sandbox/reset')
    },
  })
}
