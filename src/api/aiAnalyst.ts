import { useMutation } from '@tanstack/react-query'
import { api } from '../lib/axios'

/** One message of the conversation with Analis AI, as shown on screen */
export type AnalystMessage = {
  role: 'user' | 'assistant'
  content: string
}

export type AnalystChatPayload = {
  messages: AnalystMessage[]
  /** keeps the middleware's conversation memory together across questions */
  conversation_id?: string
}

type ApiResponse<T> = { status: string; message: string; data: T }

// the AI reads the business's data through tools before answering: allow a few minutes
const ANALYST_TIMEOUT_MS = 200_000

export async function askAnalyst(payload: AnalystChatPayload) {
  const { data } = await api.post<ApiResponse<{ answer: string }>>('/ai-analyst/chat', payload, {
    timeout: ANALYST_TIMEOUT_MS,
  })
  return data.data.answer
}

export function useAskAnalyst() {
  return useMutation({ mutationFn: askAnalyst })
}
