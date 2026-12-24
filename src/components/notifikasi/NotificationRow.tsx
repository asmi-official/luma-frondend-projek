import { CalendarClock, CircleAlert, CircleCheck, CopyCheck, CopyX, LoaderCircle, Megaphone, MessageSquareText, PackageMinus, PackageX, Scale, Undo2, type LucideIcon } from 'lucide-react'
import type { AppNotification, NotificationType } from '../../api/notification'
import { formatLastUpdated } from '../../utils/relativeTime'

// Same colours as StatusPill
const GREEN = 'bg-[#e7f4ec] text-[#149042]'
const AMBER = 'bg-[#fff4e8] text-[#b97855]'
const RED = 'bg-[#fdedef] text-[#c83e50]'
const PURPLE = 'bg-[#f4f0ff] text-[#8066b5]'

const STYLES: Record<NotificationType, { icon: LucideIcon; color: string }> = {
  PAYMENT_SUCCESS: { icon: CircleCheck, color: GREEN },
  PAYMENT_STOCK_SHORT: { icon: CircleAlert, color: AMBER },
  TRANSACTION_REFUNDED: { icon: Undo2, color: AMBER },
  SHIFT_DIFFERENCE: { icon: Scale, color: RED },
  STOCK_LOW: { icon: PackageMinus, color: AMBER },
  STOCK_EMPTY: { icon: PackageX, color: RED },
  PRODUCT_COPY_RUNNING: { icon: LoaderCircle, color: PURPLE },
  PRODUCT_COPY_DONE: { icon: CopyCheck, color: GREEN },
  PRODUCT_COPY_SKIPPED: { icon: CopyX, color: AMBER },
  PRODUCT_COPY_FAILED: { icon: CopyX, color: RED },
  CATEGORY_COPY_RUNNING: { icon: LoaderCircle, color: PURPLE },
  CATEGORY_COPY_DONE: { icon: CopyCheck, color: GREEN },
  CATEGORY_COPY_FAILED: { icon: CopyX, color: RED },
  PROMO_ENDING: { icon: CalendarClock, color: AMBER },
  CONTENT_PUBLISHED: { icon: Megaphone, color: GREEN },
  CONTENT_FAILED: { icon: CircleAlert, color: RED },
  FEEDBACK_STATUS: { icon: MessageSquareText, color: PURPLE },
}

type NotificationRowProps = {
  notification: AppNotification
  onOpen: (notification: AppNotification) => void
}

export default function NotificationRow({ notification, onOpen }: NotificationRowProps) {
  const { type, title, message, company, is_read, created_at } = notification
  // A type added to the backend later still shows, with the general icon
  const { icon: Icon, color } = STYLES[type] ?? STYLES.FEEDBACK_STATUS

  return (
    <button
      type="button"
      onClick={() => onOpen(notification)}
      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors hover:border-[#c9cef3] hover:bg-[#f6f8ff] ${
        is_read ? 'border-[#ebedf1] bg-white' : 'border-[#dfe3fb] bg-[#f6f8ff]'
      }`}
    >
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${color}`}>
        <Icon size={20} strokeWidth={1.75} aria-hidden className={Icon === LoaderCircle ? 'animate-spin' : undefined} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-start justify-between gap-2">
          <span className="text-[13px] leading-[1.4] font-semibold text-[#20242d]">{title}</span>
          {!is_read && <span role="img" aria-label="Belum dibaca" className="mt-1.5 size-2 shrink-0 rounded-full bg-[#4e5bd6]" />}
        </span>
        <span className="text-xs leading-[1.5] break-words text-[#6a7789]">{message}</span>
        <span className="text-[11px] leading-[1.4] text-[#8f99a7]">
          {[formatLastUpdated(created_at), company?.company_name].filter(Boolean).join(' · ')}
        </span>
      </span>
    </button>
  )
}
