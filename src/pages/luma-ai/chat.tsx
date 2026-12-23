import { RotateCcw, SquarePen } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useProfile } from '../../api/auth'
import { getAIConnectorErrorMessage } from '../../api/aiConnector'
import { useAskAI, type ChatMessage } from '../../api/aiChat'
import DashboardLayout from '../../components/global/DashboardLayout'
import AnswerFileCard from '../../components/luma-ai/AnswerFileCard'
import AnswerMarkdown from '../../components/luma-ai/AnswerMarkdown'
import ChatComposer from '../../components/luma-ai/ChatComposer'
import ChatFileChip from '../../components/luma-ai/ChatFileChip'
import logoMark from '../../assets/logo.svg'

// the server keeps at most 20 messages per question; older ones are dropped from what is sent
const MAX_HISTORY = 19

const EXAMPLES = [
  'Bulan ini pengeluaran paling banyak ke supplier mana?',
  'Produk mana yang stoknya habis?',
  'Promo apa saja yang sedang aktif?',
  'Buatkan caption promo untuk produk saya',
]

const newConversationId = () => `luma-chat-${crypto.randomUUID()}`

function Message({ message }: { message: ChatMessage }) {
  if (message.role === 'assistant') {
    return (
      <div className="flex w-full flex-col gap-3">
        <AnswerMarkdown text={message.content} />
        {message.answerFiles?.map((file, i) => (
          <AnswerFileCard key={i} file={file} />
        ))}
      </div>
    )
  }
  return (
    <div className="flex flex-col items-end gap-2">
      {!!message.files?.length && (
        <div className="flex max-w-full flex-wrap justify-end gap-2">
          {message.files.map((file, i) => (
            <ChatFileChip key={i} file={file} />
          ))}
        </div>
      )}
      {message.content && (
        <div className="max-w-[85%] rounded-3xl bg-[#edeffb] px-4 py-2.5 text-[15px] leading-6 break-words whitespace-pre-line text-[#20242d]">
          {message.content}
        </div>
      )}
    </div>
  )
}

export default function AIChat() {
  const { data: profile } = useProfile()
  const user = profile?.data
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [conversationId, setConversationId] = useState(newConversationId)
  const ask = useAskAI()
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (messages.length > 0) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, ask.isPending, ask.isError])

  const request = (conversation: ChatMessage[]) =>
    ask.mutate(
      { messages: conversation.slice(-MAX_HISTORY), conversationId },
      { onSuccess: ({ answer, files }) => setMessages([...conversation, { role: 'assistant', content: answer, answerFiles: files }]) },
    )

  const send = (content: string, files: File[] = []) => {
    const question: ChatMessage = { role: 'user', content, files }
    // A question that got no answer is replaced: the AI expects one question at a time
    const next = [...(ask.isError ? messages.slice(0, -1) : messages), question]
    setMessages(next)
    request(next)
  }

  const reset = () => {
    // Also drops an answer that is still on its way
    ask.reset()
    setMessages([])
    setConversationId(newConversationId())
  }

  if (user && user.role !== 'Owner') {
    return (
      <DashboardLayout pageTitle="Chat AI">
        <p className="m-4 rounded-2xl border border-[#ebedf1] bg-white p-4 text-sm text-[#4a5361] sm:m-7">
          Chat AI membaca data seluruh bisnis, jadi untuk sekarang hanya bisa dipakai Owner.
        </p>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout pageTitle="Chat AI">
      <div className="flex h-full w-full flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center gap-6 px-4 py-6">
              <img src={logoMark} alt="" className="h-9" />
              <h1 className="text-center text-2xl font-semibold text-balance text-[#20242d]">
                {user ? `Halo ${user.full_name.split(' ')[0]}, ada yang bisa dibantu?` : 'Ada yang bisa dibantu?'}
              </h1>
              <div className="flex flex-wrap justify-center gap-2">
                {EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => send(example)}
                    className="rounded-full border border-[#e1e4ea] bg-white px-3.5 py-2 text-left text-[13px] text-[#4a5361] hover:border-[#c9cef3] hover:bg-[#edeffb]"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-4 pb-6">
              <button
                type="button"
                onClick={reset}
                className="sticky top-3 z-10 flex h-9 items-center gap-2 self-end rounded-full border border-[#e1e4ea] bg-white px-3 text-xs font-medium text-[#4a5361] shadow-sm hover:bg-[#f7f8fc]"
              >
                <SquarePen size={14} />
                Chat baru
              </button>
              {messages.map((message, i) => (
                <Message key={i} message={message} />
              ))}
              {ask.isPending && (
                <p role="status" className="flex items-center gap-2 text-sm text-[#8f99a7]">
                  <span className="size-2.5 animate-pulse rounded-full bg-[#4e5bd6]" />
                  Sedang berpikir…
                </p>
              )}
              {ask.isError && (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#fdedef] px-4 py-3 text-sm text-[#c83e50]">
                  <span>{getAIConnectorErrorMessage(ask.error, 'Chat AI tidak bisa menjawab sekarang.')}</span>
                  <button type="button" onClick={() => request(messages)} className="flex items-center gap-1.5 font-semibold">
                    <RotateCcw size={14} />
                    Coba lagi
                  </button>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>

        <div className="mx-auto w-full max-w-3xl shrink-0 px-3 pb-3 sm:px-4">
          <ChatComposer key={conversationId} isBusy={ask.isPending} onSend={send} />
          <p className="pt-2 text-center text-[11px] text-[#8f99a7]">Chat AI bisa keliru. Periksa lagi angka yang penting.</p>
        </div>
      </div>
    </DashboardLayout>
  )
}
