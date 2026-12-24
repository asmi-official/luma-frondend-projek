import { CircleAlert, CircleCheck, LoaderCircle, X } from 'lucide-react'
import { useState } from 'react'
import { useRunningCopies, type CopyKind } from '../../api/copyJob'
import { getCopyResults, useNotifications } from '../../api/notification'
import TextLink from '../global/TextLink'
import CopyReportDialog from './CopyReportDialog'

const ITEM_LABELS: Record<CopyKind, string> = { PRODUCT: 'produk', CATEGORY: 'kategori' }

/** Above the list: how far a copy to other branches is, then its result until it is closed */
export default function CopyProgressCard({ kind }: { kind: CopyKind }) {
  const running = useRunningCopies().data?.find((copy) => copy.kind === kind)
  const { data } = useNotifications()
  const [lastId, setLastId] = useState<string | null>(null)
  const [isReportOpen, setIsReportOpen] = useState(false)
  if (running && running.id !== lastId) setLastId(running.id)

  // A copy started by a colleague has no notification here, so its card just disappears
  const ended = running ? undefined : data?.notifications.find(({ id, type }) => id === lastId && !type.endsWith('_RUNNING'))
  if (!running && !ended) return null

  const isFailed = ended?.type.endsWith('_FAILED') ?? false
  const results = ended && getCopyResults(ended)
  const progress = running?.progress ?? 100
  const [Icon, iconColor] = running
    ? [LoaderCircle, 'animate-spin text-[#4e5bd6]']
    : isFailed
      ? [CircleAlert, 'text-[#c83e50]']
      : ended?.type === 'PRODUCT_COPY_SKIPPED'
        ? [CircleAlert, 'text-[#b97855]']
        : [CircleCheck, 'text-[#19875a]']

  return (
    <div role="status" className="flex w-full items-start gap-3 rounded-xl border border-[#dfe3fb] bg-[#f6f8ff] p-4">
      <Icon size={22} aria-hidden className={`shrink-0 ${iconColor}`} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3 text-sm font-semibold text-[#20242d]">
          <p className="min-w-0 break-words">{ended ? ended.title : `Menyalin ${ITEM_LABELS[kind]}${running?.source_name ? ` dari ${running.source_name}` : ''}`}</p>
          {!isFailed && <span className="shrink-0">{progress}%</span>}
        </div>
        {!isFailed && (
          <div className="h-1.5 overflow-hidden rounded-full bg-[#dfe3fb]">
            <div
              className={`h-full rounded-full transition-[width] duration-500 ${running ? 'bg-[#4e5bd6]' : 'bg-[#19875a]'}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
        <p className="text-xs leading-[1.6] break-words text-[#6a7789]">
          {ended ? ended.message : 'Kamu bisa membuka menu lain. Hasilnya masuk ke notifikasi.'}
        </p>
        {results && (
          <TextLink onClick={() => setIsReportOpen(true)} className="self-start">
            Lihat Laporan
          </TextLink>
        )}
      </div>
      {ended && (
        <button type="button" onClick={() => setLastId(null)} aria-label="Tutup" className="shrink-0 text-[#8f99a7] hover:text-[#20242d]">
          <X size={16} />
        </button>
      )}
      {isReportOpen && ended && results && <CopyReportDialog notification={ended} results={results} onClose={() => setIsReportOpen(false)} />}
    </div>
  )
}
