import { useMutation } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { selectFilesToSend } from '../utils/chatFiles'
import { saveBlob } from '../utils/saveBlob'

/** A file the AI wrote. The content is markdown; the server turns it into the real file on download. */
export type AnswerFile = { name: string; content: string }

/** One message of the conversation with Chat AI, as shown on screen */
export type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
  /** Attached to a user message; kept in memory, because every question sends the conversation again */
  files?: File[]
  /** Made by the AI, in an assistant message */
  answerFiles?: AnswerFile[]
}

export type ChatPayload = {
  messages: ChatMessage[]
  /** keeps the middleware's conversation memory together across questions */
  conversationId: string
}

type ApiResponse<T> = { status: string; message: string; data: T }

// the AI reads the business's data through tools before answering: allow a few minutes
const CHAT_TIMEOUT_MS = 200_000
const DOWNLOAD_TIMEOUT_MS = 60_000

/** The answer as the AI wrote it, so it can still change its own file in a follow-up question */
const withAnswerFiles = (content: string, files: AnswerFile[]) =>
  [content, ...files.map((file) => `<file name="${file.name}">\n${file.content}\n</file>`)].join('\n')

export async function askAI({ messages, conversationId }: ChatPayload): Promise<{ answer: string; files: AnswerFile[] }> {
  const filesPerMessage = selectFilesToSend(messages)
  const form = new FormData()
  form.append('conversation_id', conversationId)
  form.append(
    'messages',
    JSON.stringify(
      messages.map(({ role, content, files = [], answerFiles = [] }, i) => ({
        role,
        // An older attachment that no longer fits is only mentioned by name
        content: files.length > filesPerMessage[i].length ? `${content}\n(Lampiran sebelumnya: ${files.map((file) => file.name).join(', ')})` : withAnswerFiles(content, answerFiles),
        file_count: filesPerMessage[i].length,
      })),
    ),
  )
  filesPerMessage.flat().forEach((file) => form.append('files', file, file.name))

  const { data } = await api.post<ApiResponse<{ answer: string; files?: AnswerFile[] }>>('/ai-analyst/chat', form, { timeout: CHAT_TIMEOUT_MS })
  return { answer: data.data.answer, files: data.data.files ?? [] }
}

export function useAskAI() {
  return useMutation({ mutationFn: askAI })
}

export async function downloadAnswerFile(file: AnswerFile) {
  const { data } = await api.post<Blob>('/ai-analyst/files', file, { responseType: 'blob', timeout: DOWNLOAD_TIMEOUT_MS })
  saveBlob(data, file.name)
}

export function useDownloadAnswerFile() {
  return useMutation({ mutationFn: downloadAnswerFile })
}
