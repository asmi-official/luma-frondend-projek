import { useMutation } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { selectFilesToSend } from '../utils/chatFiles'

/** One message of the conversation with Chat AI, as shown on screen */
export type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
  /** Attached to a user message; kept in memory, because every question sends the conversation again */
  files?: File[]
}

export type ChatPayload = {
  messages: ChatMessage[]
  /** keeps the middleware's conversation memory together across questions */
  conversationId: string
}

type ApiResponse<T> = { status: string; message: string; data: T }

// the AI reads the business's data through tools before answering: allow a few minutes
const CHAT_TIMEOUT_MS = 200_000

export async function askAI({ messages, conversationId }: ChatPayload) {
  const filesPerMessage = selectFilesToSend(messages)
  const form = new FormData()
  form.append('conversation_id', conversationId)
  form.append(
    'messages',
    JSON.stringify(
      messages.map(({ role, content, files = [] }, i) => ({
        role,
        // An older attachment that no longer fits is only mentioned by name
        content: files.length > filesPerMessage[i].length ? `${content}\n(Lampiran sebelumnya: ${files.map((file) => file.name).join(', ')})` : content,
        file_count: filesPerMessage[i].length,
      })),
    ),
  )
  filesPerMessage.flat().forEach((file) => form.append('files', file, file.name))

  const { data } = await api.post<ApiResponse<{ answer: string }>>('/ai-analyst/chat', form, { timeout: CHAT_TIMEOUT_MS })
  return data.data.answer
}

export function useAskAI() {
  return useMutation({ mutationFn: askAI })
}
