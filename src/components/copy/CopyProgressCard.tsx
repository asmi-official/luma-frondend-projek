import { CircleAlert, CircleCheck, LoaderCircle, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useRunningCopies, type CopyKind } from '../../api/copyJob'
import { useNotifications } from '../../api/notification'
import { useDetailParam } from '../../hooks/useDetailParam'
import { COPY_PARAM } from '../../lib/notificationLink'
import CopyBranchResults from './CopyBranchResults'
import MenuLink from '../global/MenuLink'

const ITEM_LABELS: Record<CopyKind, string> = { PRODUCT: 'produk', CATEGORY: 'kategori' }

// Yellow warns, green is done, red failed, so the result is clear before reading
const STYLES = {
  running: { icon: LoaderCircle, iconColor: 'animate-spin text-[#4e5bd6]', boxColor: 'border-[#dfe3fb] bg-[#f6f8ff]' },
  done: { icon: CircleCheck, iconColor: 'text-[#149042]', boxColor: 'border-[#7fcf9d] bg-[#e4f7eb]' },
  skipped: { icon: CircleAlert, iconColor: 'text-[#d97706]', boxColor: 'border-[#f5c02c] bg-[#fff4cc]' },
  failed: { icon: CircleAlert, iconColor: 'text-[#c83e50]', boxColor: 'border-[#ef9aa5] bg-[#fde4e7]' },
}

/** Above the list: how far a copy to other branches is, then its result until it is closed. A notification opens the result here again. */
export default function CopyProgressCard({ kind }: { kind: CopyKind }) {
  const running = useRunningCopies().data?.find((copy) => copy.kind === kind)
  const { data } = useNotifications()
  const [lastId, setLastId] = useState<string | null>(null)
  const [linkedId, clearLinkedId] = useDetailParam(COPY_PARAM)
  if (running && running.id !== lastId) setLastId(running.id)

  // The new copy replaces the older result that was opened from a notification
  const isReplaced = Boolean(running && linkedId)
  useEffect(() => {
    if (isReplaced) clearLinkedId()
  }, [isReplaced, clearLinkedId])

  // A copy started by a colleague has no notification here, so its card just disappears
  const ended = running ? undefined : data?.notifications.find(({ id, type }) => id === (linkedId ?? lastId) && !type.endsWith('_RUNNING'))
  if (!running && !ended) return null

  const isFailed = ended?.type.endsWith('_FAILED') ?? false
  const isMissingCategories = ended?.type === 'PRODUCT_COPY_SKIPPED'
  const results = ended?.details?.results
  const progress = running?.progress ?? 100
  const { icon: Icon, iconColor, boxColor } = running ? STYLES.running : isFailed ? STYLES.failed : isMissingCategories ? STYLES.skipped : STYLES.done

  const close = () => {
    setLastId(null)
    if (linkedId) clearLinkedId()
  }

  return (
    <div role="status" className={`flex w-full items-start gap-3 rounded-xl border p-4 ${boxColor}`}>
      <Icon size={22} aria-hidden className={`shrink-0 ${iconColor}`} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3 text-sm font-semibold text-[#20242d]">
          <p className="min-w-0 break-words">{ended ? ended.title : `Menyalin ${ITEM_LABELS[kind]}${running?.source_name ? ` dari ${running.source_name}` : ''}`}</p>
          {!isFailed && <span className="shrink-0">{progress}%</span>}
        </div>
        {running && (
          <div className="h-1.5 overflow-hidden rounded-full bg-[#dfe3fb]">
            <div className="h-full rounded-full bg-[#4e5bd6] transition-[width] duration-500" style={{ width: `${progress}%` }} />
          </div>
        )}
        <p className="text-xs leading-[1.6] break-words text-[#6a7789]">
          {ended ? ended.message : 'Kamu bisa membuka menu lain. Hasilnya masuk ke notifikasi.'}
        </p>
        {results && <CopyBranchResults results={results} />}
        {isMissingCategories && (
          <>
            <p className="text-xs leading-[1.6] text-[#7a4f00]">Salin kategorinya ke cabang itu dulu, lalu salin lagi produknya.</p>
            <MenuLink menu="Kategori" variant="button" />
          </>
        )}
        {ended?.type === 'CATEGORY_COPY_DONE' && (
          <>
            <p className="text-xs leading-[1.6] text-[#4a5361]">Kategorinya sudah siap. Sekarang produknya bisa disalin.</p>
            <MenuLink menu="Produk" variant="button" />
          </>
        )}
      </div>
      {ended && (
        <button type="button" onClick={close} aria-label="Tutup" className="-m-2 shrink-0 p-2 text-[#6a7789] hover:text-[#20242d]">
          <X size={16} />
        </button>
      )}
    </div>
  )
}
