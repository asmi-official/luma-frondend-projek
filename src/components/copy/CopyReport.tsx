import { X } from 'lucide-react'
import { useState } from 'react'
import type { CopyResult } from '../../api/copyJob'
import { useNotifications, type NotificationType } from '../../api/notification'
import MenuLink from '../global/MenuLink'
import { getCopyStyle } from './copyStyles'

const COUNTS = [
  { key: 'copied' as const, label: 'baru' },
  { key: 'updated' as const, label: 'diperbarui' },
  { key: 'skipped' as const, label: 'dilewati' },
]

// Categories go first, products follow, so each result leads to the other menu
const NEXT_STEPS: Partial<Record<NotificationType, { text: string; menu: string }>> = {
  PRODUCT_COPY_SKIPPED: { text: 'Salin kategorinya ke cabang itu dulu, lalu salin lagi produknya.', menu: 'Kategori' },
  CATEGORY_COPY_DONE: { text: 'Kategorinya sudah siap. Sekarang produknya bisa disalin.', menu: 'Produk' },
}

function BranchResult({ result }: { result: CopyResult }) {
  return (
    <li className="flex flex-col gap-1">
      <p className="font-semibold break-words text-[#20242d]">{result.company_name}</p>
      <p>{COUNTS.map(({ key, label }) => `${result[key].toLocaleString('id-ID')} ${label}`).join(' · ')}</p>
      {!!result.missing_categories?.length && (
        <>
          <p className="mt-1">Kategori yang belum ada di cabang ini:</p>
          <ul className="flex flex-col gap-1 text-[#20242d]">
            {result.missing_categories.map(({ name, products }) => (
              <li key={name} className="flex justify-between gap-3">
                <span className="min-w-0 break-words">{name}</span>
                <span className="shrink-0">{products.toLocaleString('id-ID')} produk</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </li>
  )
}

/** At the top of the copy form: what the copy of this notification did and what is missing, until it is closed */
export default function CopyReport({ notificationId }: { notificationId: string }) {
  const { data } = useNotifications()
  const [isClosed, setIsClosed] = useState(false)
  const notification = data?.notifications.find(({ id }) => id === notificationId)
  if (!notification || isClosed) return null

  const { type, title, message, details } = notification
  const { icon: Icon, iconColor, boxColor } = getCopyStyle(type)
  const next = NEXT_STEPS[type]

  return (
    <section aria-label="Hasil salinan" className={`flex w-full flex-col gap-3 rounded-xl border p-4 text-xs leading-[1.6] text-[#6a7789] ${boxColor}`}>
      <div className="flex items-start gap-2">
        <Icon size={18} aria-hidden className={`mt-px shrink-0 ${iconColor}`} />
        <h3 className="min-w-0 flex-1 text-sm font-semibold break-words text-[#20242d]">{title}</h3>
        <button
          type="button"
          onClick={() => setIsClosed(true)}
          aria-label="Tutup keterangan"
          className="-m-2 shrink-0 rounded-lg p-2 text-[#6a7789] hover:text-[#20242d]"
        >
          <X size={18} />
        </button>
      </div>
      {details?.results ? (
        <ul className="flex max-h-64 flex-col gap-3 overflow-y-auto">
          {details.results.map((result) => (
            <BranchResult key={result.company_id} result={result} />
          ))}
        </ul>
      ) : (
        <p className="break-words">{message}</p>
      )}
      {next && (
        <>
          <p className="text-[#20242d]">{next.text}</p>
          <MenuLink menu={next.menu} variant="button" />
        </>
      )}
    </section>
  )
}
