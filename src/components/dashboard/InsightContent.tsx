import { RefreshCw } from 'lucide-react'
import type { useInsight } from '../../api/dashboard'
import { getApiErrorMessage } from '../../lib/apiError'

export type InsightQuery = ReturnType<typeof useInsight>

const MESSAGE_CLASS = 'text-[13px] leading-[21px] text-[#6a7789]'

/** The AI puts ** around the key parts */
function HighlightedText({ text }: { text: string }) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="font-semibold text-[#4e5bd6]">
        {part}
      </span>
    ) : (
      part
    ),
  )
}

/** The AI's headline and summary, or why they are not there yet; shared by the card and the full analysis */
export function InsightContent({ query }: { query: InsightQuery }) {
  const { insight, error, retry, isRetrying } = query

  if (error || insight?.status === 'failed') {
    return (
      <div className="flex flex-col items-start gap-2" role="status">
        <p className={MESSAGE_CLASS}>
          Insight belum bisa dibuat. {insight?.status === 'failed' ? insight.message : getApiErrorMessage(error)}
        </p>
        <button
          type="button"
          onClick={retry}
          disabled={isRetrying}
          className="flex h-9 items-center gap-1.5 rounded-xl border border-[#cecaf8] bg-white px-3 text-[13px] font-semibold text-[#4e5bd6] hover:bg-[#f7f8fd] disabled:opacity-60"
        >
          <RefreshCw size={14} className={isRetrying ? 'animate-spin' : ''} />
          Coba Lagi
        </button>
      </div>
    )
  }
  if (insight?.status === 'empty') {
    return <p className={MESSAGE_CLASS}>Belum ada penjualan di periode ini. Insight muncul setelah ada transaksi lunas.</p>
  }
  if (insight?.status === 'done') {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-[13.5px] leading-[18.5px] font-semibold text-[#20242d]">{insight.headline}</p>
        <p className={MESSAGE_CLASS}>
          <HighlightedText text={insight.summary} />
        </p>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-2.5" role="status">
      <p className={MESSAGE_CLASS}>Luma sedang membaca penjualan Anda. Ini bisa makan waktu 1 sampai 2 menit.</p>
      {['w-full', 'w-11/12', 'w-2/3'].map((width) => (
        <span key={width} className={`h-3 animate-pulse rounded bg-[#4e5bd6]/10 ${width}`} />
      ))}
    </div>
  )
}
