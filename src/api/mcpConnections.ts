import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'

const MCP_CONNECTIONS_QUERY_KEY = ['mcp-connections']

/** An AI app the Owner connected: with a Luma login, or with an x-api-key made in the menu */
export type McpConnection = {
  id: string
  name: string
  type: 'login' | 'key'
  /** start of the key, e.g. "luma_Ab12Cd3"; null for a login */
  key_prefix: string | null
  last_used_at: string | null
  created_at: string
}

export type McpConnectionStatus = {
  /** address to paste into the AI app; null = the server is not set up yet */
  url: string | null
  connections: McpConnection[]
}

/** The AI app that is asking for access, shown on the consent page */
export type McpAuthorization = {
  /** chosen by the app itself, so not proof of who it is */
  client_name: string
  redirect_host: string
  /** the app runs on the Owner's own computer */
  is_local: boolean
  account_email: string
}

type ApiResponse<T> = { status: string; message: string; data: T }

export function useMcpConnections() {
  return useQuery({
    queryKey: MCP_CONNECTIONS_QUERY_KEY,
    queryFn: async () => (await api.get<ApiResponse<McpConnectionStatus>>('/mcp-connections')).data.data,
    // a 403 (not an Owner) will not fix itself by retrying
    retry: false,
  })
}

/** The full key is only in this answer; the backend keeps a hash of it */
export function useCreateMcpKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (name: string) =>
      (await api.post<ApiResponse<McpConnection & { key: string }>>('/mcp-connections', { name })).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MCP_CONNECTIONS_QUERY_KEY }),
  })
}

export function useDeleteMcpConnection() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/mcp-connections/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MCP_CONNECTIONS_QUERY_KEY }),
  })
}

export function useMcpAuthorization(request: string) {
  return useQuery({
    queryKey: [...MCP_CONNECTIONS_QUERY_KEY, 'authorization', request],
    queryFn: async () =>
      (await api.get<ApiResponse<McpAuthorization>>('/mcp-connections/authorization', { params: { request } })).data.data,
    retry: false,
  })
}

/** Allows or refuses the app; the answer is the address that leads back to it */
export function useDecideMcpAuthorization() {
  return useMutation({
    mutationFn: async (payload: { request: string; allow: boolean }) =>
      (await api.post<ApiResponse<{ redirect_url: string }>>('/mcp-connections/authorization', payload)).data.data,
  })
}
