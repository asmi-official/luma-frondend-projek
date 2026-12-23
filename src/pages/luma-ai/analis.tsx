import { RotateCcwIcon, SendHorizontalIcon, SparklesIcon } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { getAIConnectorErrorMessage } from '../../api/aiConnector'
import { useAskAnalyst, type AnalystMessage } from '../../api/aiAnalyst'
import DashboardLayout from '../../components/global/DashboardLayout'
import PageHeader from '../../components/global/PageHeader'
import AnswerMarkdown from '../../components/luma-ai/AnswerMarkdown'
import { useAuthStore } from '../../store/authStore'

// the server keeps at most 20 messages per question; older ones are dropped from what is sent
const MAX_HISTORY = 19

const EXAMPLES = [
  'Bulan ini pengeluaran paling banyak ke supplier mana?',
  'Berapa nilai stok saya sekarang, dan produk mana yang stoknya habis?',
  'Ada pembelian yang masih Draft?',
  'Promo apa saja yang sedang aktif?',
  'Berapa konten pemasaran yang perlu ditinjau?',
]

const newConversationId = () => `luma-analis-${crypto.randomUUID()}`

export default function AIAnalyst() {
  const isOwner = useAuthStore((state) => state.user?.role === 'Owner')
  const [messages, setMessages] = useState<AnalystMessage[]>([])
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [conversationId, setConversationId] = useState(newConversationId)
  const ask = useAskAnalyst()
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, ask.isPending])

  const send = (text: string) => {
    const question = text.trim()
    if (!question || ask.isPending) return
    const next: AnalystMessage[] = [...messages, { role: 'user', content: question }]
    setMessages(next)
    setDraft('')
    setError(null)
    ask.mutate(
      { messages: next.slice(-MAX_HISTORY), conversation_id: conversationId },
      {
        onSuccess: (answer) => setMessages((current) => [...current, { role: 'assistant', content: answer }]),
        onError: (err) => setError(getAIConnectorErrorMessage(err, 'Analis AI tidak bisa menjawab sekarang. Silakan coba lagi.')),
      },
    )
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send(draft)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(draft)
    }
  }

  const reset = () => {
    setMessages([])
    setError(null)
    setConversationId(newConversationId())
  }

  return (
    <DashboardLayout pageTitle="Analis AI">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        <div className="flex w-full flex-wrap items-start justify-between gap-3">
          <PageHeader
            title="Analis AI"
            description="Tanyakan kondisi bisnismu: stok, pengeluaran, promo, karyawan, dan pemasaran. Jawaban dihitung dari data bisnismu sendiri."
          />
          {messages.length > 0 && (
            <button
              type="button"
              onClick={reset}
              className="flex items-center gap-2 rounded-xl border border-[#ebedf1] bg-white px-3 py-2 text-xs font-medium text-[#4a5361] hover:bg-[#f7f8fc]"
            >
              <RotateCcwIcon size={14} />
              Percakapan baru
            </button>
          )}
        </div>

        {!isOwner ? (
          <div className="rounded-2xl border border-[#ebedf1] bg-white p-4 text-sm text-[#4a5361]">
            Analis AI membaca data seluruh bisnis, jadi untuk sekarang hanya bisa dipakai Owner.
          </div>
        ) : (
          <div className="flex w-full flex-col gap-4 rounded-2xl border border-[#ebedf1] bg-white p-4 sm:p-5">
            {messages.length === 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#20242d]">
                  <SparklesIcon size={16} className="text-[#4e5bd6]" />
                  Contoh pertanyaan
                </div>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLES.map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => send(example)}
                      className="rounded-full border border-[#e1e4ea] bg-[#f7f8fc] px-3 py-1.5 text-left text-xs text-[#4a5361] hover:border-[#c9cef3] hover:bg-[#edeffb]"
                    >
                      {example}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-[#8f99a7]">
                  Penjualan dan omzet belum dicatat di Luma, jadi belum bisa dianalisis.
                </p>
              </div>
            )}

            <div className="flex flex-col gap-4">
              {messages.map((message, i) =>
                message.role === 'user' ? (
                  <div key={i} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[#4e5bd6] px-4 py-2.5 text-sm whitespace-pre-line text-white">
                      {message.content}
                    </div>
                  </div>
                ) : (
                  <div key={i} className="flex justify-start">
                    <div className="w-full max-w-[95%] rounded-2xl rounded-bl-md border border-[#f0f1f5] bg-[#fbfbfd] px-4 py-3">
                      <AnswerMarkdown text={message.content} />
                    </div>
                  </div>
                ),
              )}
              {ask.isPending && (
                <div className="flex items-center gap-2 text-xs text-[#8f99a7]">
                  <span className="size-2 animate-pulse rounded-full bg-[#4e5bd6]" />
                  Analis sedang membaca data bisnismu…
                </div>
              )}
              {error && <div className="rounded-xl bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">{error}</div>}
              <div ref={endRef} />
            </div>

            <form onSubmit={onSubmit} className="flex items-end gap-2 border-t border-[#f0f1f5] pt-4">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKeyDown}
                rows={2}
                maxLength={4000}
                placeholder="Tulis pertanyaan tentang bisnismu…"
                className="min-h-[44px] flex-1 resize-none rounded-xl border border-[#e1e4ea] px-3 py-2.5 text-sm text-[#20242d] outline-none focus:border-[#4e5bd6]"
              />
              <button
                type="submit"
                disabled={!draft.trim() || ask.isPending}
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#4e5bd6] text-white disabled:opacity-40"
                aria-label="Kirim"
              >
                <SendHorizontalIcon size={18} />
              </button>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
