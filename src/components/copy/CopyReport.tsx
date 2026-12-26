import { X } from 'lucide-react'
import { useState } from 'react'
import { useNotifications, type NotificationType } from '../../api/notification'
import MenuLink from '../global/MenuLink'
import CopyBranchResults from './CopyBranchResults'
import { getCopyStyle } from './copyStyles'

// Categories go first, products follow, so each result leads to the other menu
const NEXT_STEPS: Partial<Record<NotificationType, { text: string; menu: string }>> = {
  PRODUCT_COPY_SKIPPED: { text: 'Salin kategorinya ke cabang itu dulu, lalu salin lagi produknya.', menu: 'Kategori' },
  CATEGORY_COPY_DONE: { text: 'Kategorinya sudah siap. Sekarang produknya bisa disalin.', menu: 'Produk' },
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
        <CopyBranchResults results={details.results} />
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
