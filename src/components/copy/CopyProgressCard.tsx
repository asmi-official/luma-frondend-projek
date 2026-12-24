import { X } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useRunningCopies, type CopyKind } from '../../api/copyJob'
import { useNotifications } from '../../api/notification'
import { COPY_PARAM } from '../../lib/notificationLink'
import { getCopyStyle } from './copyStyles'

const ITEM_LABELS: Record<CopyKind, string> = { PRODUCT: 'produk', CATEGORY: 'kategori' }

/** Above the list: how far a copy to other branches is, then one line that it ended. The report itself is in the copy form. */
export default function CopyProgressCard({ kind }: { kind: CopyKind }) {
  const running = useRunningCopies().data?.find((copy) => copy.kind === kind)
  const { data } = useNotifications()
  const [, setSearchParams] = useSearchParams()
  const [lastId, setLastId] = useState<string | null>(null)
  if (running && running.id !== lastId) setLastId(running.id)

  // A copy started by a colleague has no notification here, so its card just disappears
  const ended = running ? undefined : data?.notifications.find(({ id, type }) => id === lastId && !type.endsWith('_RUNNING'))
  if (!running && !ended) return null

  const { icon: Icon, iconColor, boxColor } = getCopyStyle(ended?.type)
  const title = ended?.title ?? `Menyalin ${ITEM_LABELS[kind]}${running?.source_name ? ` dari ${running.source_name}` : ''}`
  const progress = running?.progress ?? 100

  const openReport = () => {
    setLastId(null)
    if (ended) setSearchParams({ [COPY_PARAM]: ended.id })
  }

  return (
    <div role="status" className={`flex w-full flex-col gap-2 rounded-xl border px-4 py-3 ${boxColor}`}>
      <div className="flex items-center gap-3 text-sm font-semibold text-[#20242d]">
        <Icon size={20} aria-hidden className={`shrink-0 ${iconColor}`} />
        <p className="min-w-0 flex-1 break-words">{title}</p>
        {!ended?.type.endsWith('_FAILED') && <span className="shrink-0">{progress}%</span>}
        {ended && (
          <>
            <button type="button" onClick={openReport} className="h-9 shrink-0 text-[13px] text-[#4e5bd6] hover:text-[#3f4bc0]">
              Lihat Detail
            </button>
            <button type="button" onClick={() => setLastId(null)} aria-label="Tutup" className="-m-2 shrink-0 p-2 text-[#6a7789] hover:text-[#20242d]">
              <X size={16} />
            </button>
          </>
        )}
      </div>
      {running && (
        <>
          <div className="h-1.5 overflow-hidden rounded-full bg-[#dfe3fb]">
            <div className="h-full rounded-full bg-[#4e5bd6] transition-[width] duration-500" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs leading-[1.6] text-[#6a7789]">Kamu bisa membuka menu lain. Hasilnya masuk ke notifikasi.</p>
        </>
      )}
    </div>
  )
}
