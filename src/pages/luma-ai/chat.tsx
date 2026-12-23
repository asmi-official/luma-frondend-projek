import { History, RotateCcw, SquarePen } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProfile } from '../../api/auth'
import { getAIConnectorErrorMessage } from '../../api/aiConnector'
import { useAskAI, useOpenChat, type ChatQuestion, type ChatTurn } from '../../api/aiChat'
import DashboardLayout from '../../components/global/DashboardLayout'
import AnswerFileCard from '../../components/luma-ai/AnswerFileCard'
import AnswerMarkdown from '../../components/luma-ai/AnswerMarkdown'
import ChatComposer from '../../components/luma-ai/ChatComposer'
import ChatFileChip from '../../components/luma-ai/ChatFileChip'
import ChatHistoryDrawer from '../../components/luma-ai/ChatHistoryDrawer'
import { getApiErrorMessage } from '../../lib/apiError'
import logoMark from '../../assets/logo.svg'

const EXAMPLES = [
  'Bulan ini pengeluaran paling banyak ke supplier mana?',
  'Produk mana yang stoknya habis?',
  'Promo apa saja yang sedang aktif?',
  'Buatkan caption promo untuk produk saya',
]

const TOP_BUTTON =
  'pointer-events-auto flex h-9 items-center gap-2 rounded-full border border-[#e1e4ea] bg-white px-3 text-xs font-medium text-[#4a5361] shadow-sm hover:bg-[#f7f8fc]'

function Question({ content, attachments, files = [] }: { content: string; attachments: string[]; files?: File[] }) {
  return (
    <div className="flex flex-col items-end gap-2">
      {attachments.length > 0 && (
        <div className="flex max-w-full flex-wrap justify-end gap-2">
          {attachments.map((name, i) => (
            <ChatFileChip key={i} name={name} file={files[i]} />
          ))}
        </div>
      )}
      {content && (
        <div className="max-w-[85%] rounded-3xl bg-[#edeffb] px-4 py-2.5 text-[15px] leading-6 break-words whitespace-pre-line text-[#20242d]">
          {content}
        </div>
      )}
    </div>
  )
}

function Turn({ turn }: { turn: ChatTurn }) {
  return (
    <>
      <Question content={turn.question} attachments={turn.attachments} files={turn.sentFiles} />
      <div className="flex w-full flex-col gap-3">
        <AnswerMarkdown text={turn.answer} />
        {turn.files.map((file, i) => (
          <AnswerFileCard key={i} file={file} />
        ))}
      </div>
    </>
  )
}

export default function AIChat() {
  const { data: profile } = useProfile()
  const user = profile?.data
  // In the address, so the same chat is still open after a refresh
  const [searchParams, setSearchParams] = useSearchParams()
  const chatId = searchParams.get('chat')
  const setChatId = (id: string | null) => setSearchParams(id ? { chat: id } : {}, { replace: true })

  const [turns, setTurns] = useState<ChatTurn[]>([])
  const [hasOlder, setHasOlder] = useState(false)
  /** The question being answered, or the one that failed */
  const [question, setQuestion] = useState<ChatQuestion | null>(null)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  /** Another number empties the message box */
  const [composerKey, setComposerKey] = useState(0)
  const ask = useAskAI()
  const chat = useOpenChat()
  const older = useOpenChat()
  const endRef = useRef<HTMLDivElement>(null)
  const isEmpty = turns.length === 0 && !question && !chat.isPending && !chat.isError
  const lastTurnId = turns.at(-1)?.id

  useEffect(() => {
    if (lastTurnId || question) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [lastTurnId, question, ask.isError])

  const load = (id: string) =>
    chat.mutate(
      { id },
      {
        onSuccess: ({ messages, has_more }) => {
          setTurns(messages)
          setHasOlder(has_more)
        },
      },
    )

  useEffect(() => {
    if (chatId) load(chatId)
    // only the chat in the address when the page opens; later ones go through switchTo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadOlder = () => {
    if (!chatId) return
    older.mutate(
      { id: chatId, before: turns[0].created_at },
      {
        onSuccess: ({ messages, has_more }) => {
          setTurns((current) => [...messages, ...current])
          setHasOlder(has_more)
        },
      },
    )
  }

  const request = (asked: ChatQuestion) => {
    setQuestion(asked)
    ask.mutate(
      { chatId, question: asked, turns },
      {
        onSuccess: ({ chatId: id, turn }) => {
          setTurns((current) => [...current, turn])
          setQuestion(null)
          setChatId(id)
        },
      },
    )
  }

  const send = (content: string, files: File[] = []) => request({ content, files })

  /** Opens another chat, or an empty one. An answer still on its way is not shown here, but the server saves it. */
  const switchTo = (id: string | null) => {
    ask.reset()
    chat.reset()
    older.reset()
    setTurns([])
    setHasOlder(false)
    setQuestion(null)
    setComposerKey((key) => key + 1)
    setChatId(id)
    setIsHistoryOpen(false)
    if (id) load(id)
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
        <div className="relative min-h-0 flex-1">
          <div className="pointer-events-none absolute inset-x-0 top-3 z-10 mx-auto flex w-full max-w-3xl justify-end gap-2 px-4">
            <button type="button" onClick={() => setIsHistoryOpen(true)} className={TOP_BUTTON}>
              <History size={14} />
              Riwayat
            </button>
            {!isEmpty && (
              <button type="button" onClick={() => switchTo(null)} className={TOP_BUTTON}>
                <SquarePen size={14} />
                Chat baru
              </button>
            )}
          </div>

          <div className="h-full overflow-y-auto">
            {isEmpty ? (
              <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center gap-6 px-4 pt-16 pb-6">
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
              <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-16 pb-6">
                {chat.isPending && (
                  <p role="status" className="text-center text-sm text-[#8f99a7]">
                    Membuka obrolan…
                  </p>
                )}
                {chat.isError && (
                  <p role="alert" className="rounded-2xl bg-[#fdedef] px-4 py-3 text-sm text-[#c83e50]">
                    {getApiErrorMessage(chat.error)}
                  </p>
                )}
                {hasOlder && (
                  <button type="button" onClick={loadOlder} disabled={older.isPending} className="self-center text-[13px] font-medium text-[#4e5bd6] disabled:opacity-60">
                    {older.isPending ? 'Memuat…' : older.isError ? 'Gagal dimuat, coba lagi' : 'Tampilkan pesan sebelumnya'}
                  </button>
                )}
                {turns.map((turn) => (
                  <Turn key={turn.id} turn={turn} />
                ))}
                {question && <Question content={question.content} attachments={question.files.map((file) => file.name)} files={question.files} />}
                {ask.isPending && (
                  <p role="status" className="flex items-center gap-2 text-sm text-[#8f99a7]">
                    <span className="size-2.5 animate-pulse rounded-full bg-[#4e5bd6]" />
                    Sedang berpikir…
                  </p>
                )}
                {ask.isError && question && (
                  <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#fdedef] px-4 py-3 text-sm text-[#c83e50]">
                    <span>{getAIConnectorErrorMessage(ask.error, 'Chat AI tidak bisa menjawab sekarang.')}</span>
                    <button type="button" onClick={() => request(question)} className="flex items-center gap-1.5 font-semibold">
                      <RotateCcw size={14} />
                      Coba lagi
                    </button>
                  </div>
                )}
                <div ref={endRef} />
              </div>
            )}
          </div>
        </div>

        <div className="mx-auto w-full max-w-3xl shrink-0 px-3 pb-3 sm:px-4">
          <ChatComposer key={composerKey} isBusy={ask.isPending || chat.isPending || chat.isError} onSend={send} />
          <p className="pt-2 text-center text-[11px] text-[#8f99a7]">Chat AI bisa keliru. Periksa lagi angka yang penting.</p>
        </div>
      </div>

      <ChatHistoryDrawer open={isHistoryOpen} activeId={chatId} onClose={() => setIsHistoryOpen(false)} onOpenChat={switchTo} />
    </DashboardLayout>
  )
}
