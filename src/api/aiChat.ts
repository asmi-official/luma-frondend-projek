import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { selectFilesToSend } from '../utils/chatFiles'
import { saveBlob } from '../utils/saveBlob'

/** A file the AI wrote. The content is markdown; the server turns it into the real file on download. */
export type AnswerFile = { name: string; content: string }

/** One question with its answer, as saved on the server */
export type ChatTurn = {
  id: string
  question: string
  /** Names of the files that came with the question; the server does not keep the files themselves */
  attachments: string[]
  answer: string
  /** Made by the AI */
  files: AnswerFile[]
  created_at: string
  /** The attached files while this page still has them: sent again with the next questions */
  sentFiles?: File[]
}

export type ChatQuestion = { content: string; files: File[] }

export type ChatSummary = { id: string; title: string; created_at: string; updated_at: string }

export type ChatDetail = { id: string; title: string; messages: ChatTurn[]; has_more: boolean }

type ApiResponse<T> = { status: string; message: string; data: T }
type ChatListResponse = ApiResponse<ChatSummary[]> & { meta: { page: number; total: number; total_pages: number } }

// the AI reads the business's data through tools before answering: allow a few minutes
const CHAT_TIMEOUT_MS = 200_000
const DOWNLOAD_TIMEOUT_MS = 60_000
const CHAT_LIST_KEY = ['ai-chats']
const CHAT_LIST_SIZE = 20

type AskInput = {
  /** null starts a new chat */
  chatId: string | null
  question: ChatQuestion
  /** The turns on screen, for their attached files; the server reads the conversation itself */
  turns: ChatTurn[]
}

export async function askAI({ chatId, question, turns }: AskInput): Promise<{ chatId: string; turn: ChatTurn }> {
  const filesPerMessage = selectFilesToSend([...turns.map((turn) => ({ files: turn.sentFiles })), { files: question.files }])
  const form = new FormData()
  if (chatId) form.append('chat_id', chatId)
  form.append('content', question.content)
  // Which message each file belongs to; '' is the new question
  form.append('file_message_ids', JSON.stringify(filesPerMessage.flatMap((files, i) => files.map(() => turns[i]?.id ?? ''))))
  filesPerMessage.flat().forEach((file) => form.append('files', file, file.name))

  const { data } = await api.post<ApiResponse<{ chat_id: string; message: ChatTurn }>>('/ai-analyst/chat', form, { timeout: CHAT_TIMEOUT_MS })
  return { chatId: data.data.chat_id, turn: { ...data.data.message, sentFiles: question.files } }
}

export function useAskAI() {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: askAI, onSettled: () => queryClient.invalidateQueries({ queryKey: CHAT_LIST_KEY }) })
}

/** The chats of this user, last used first */
export function useChats(search: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: [...CHAT_LIST_KEY, search],
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<ChatListResponse>('/ai-analyst/chats', { params: { search: search || undefined, page: pageParam, limit: CHAT_LIST_SIZE } })
      return data
    },
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page < meta.total_pages ? meta.page + 1 : undefined),
    enabled,
  })
}

/** The last turns of a chat, or the ones before `before` (the created_at of the oldest turn on screen) */
export function useOpenChat() {
  return useMutation({
    mutationFn: async ({ id, before }: { id: string; before?: string }) => {
      const { data } = await api.get<ApiResponse<ChatDetail>>(`/ai-analyst/chats/${id}`, { params: { before } })
      return data.data
    },
  })
}

export function useDeleteChat() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/ai-analyst/chats/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CHAT_LIST_KEY }),
  })
}

export async function downloadAnswerFile(file: AnswerFile) {
  const { data } = await api.post<Blob>('/ai-analyst/files', file, { responseType: 'blob', timeout: DOWNLOAD_TIMEOUT_MS })
  saveBlob(data, file.name)
}

export function useDownloadAnswerFile() {
  return useMutation({ mutationFn: downloadAnswerFile })
}
