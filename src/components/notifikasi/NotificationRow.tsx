import { CalendarClock, CircleAlert, CircleCheck, Megaphone, MessageSquareText, PackageMinus, PackageX, type LucideIcon } from 'lucide-react'
import type { AppNotification, NotificationType } from '../../api/notification'
import { formatLastUpdated } from '../../utils/relativeTime'

const GREEN = 'bg-[#e9f8f0] text-[#1f9d61]'
const AMBER = 'bg-[#fff5e5] text-[#b86e00]'
const RED = 'bg-[#fdecec] text-[#d64545]'
const BLUE = 'bg-[#eef0ff] text-[#4e5bd6]'

const STYLES: Record<NotificationType, { icon: LucideIcon; color: string }> = {
  PAYMENT_SUCCESS: { icon: CircleCheck, color: GREEN },
  PAYMENT_STOCK_SHORT: { icon: CircleAlert, color: AMBER },
  STOCK_LOW: { icon: PackageMinus, color: AMBER },
  STOCK_EMPTY: { icon: PackageX, color: RED },
  PROMO_ENDING: { icon: CalendarClock, color: AMBER },
  CONTENT_PUBLISHED: { icon: Megaphone, color: GREEN },
  CONTENT_FAILED: { icon: CircleAlert, color: RED },
  FEEDBACK_STATUS: { icon: MessageSquareText, color: BLUE },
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
      className={`flex w-full items-start gap-3 border-b border-[#f0f1f5] px-4 py-3 text-left last:border-b-0 hover:bg-[#f7f8fc] ${
        is_read ? 'bg-white' : 'bg-[#f6f8ff]'
      }`}
    >
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${color}`}>
        <Icon size={18} aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={`text-[13px] leading-5 text-[#20242d] ${is_read ? 'font-medium' : 'font-semibold'}`}>{title}</span>
        <span className="text-xs leading-[1.5] break-words text-[#6a7789]">{message}</span>
        <span className="text-[11px] leading-4 text-[#8f99a7]">
          {[formatLastUpdated(created_at), company?.company_name].filter(Boolean).join(' · ')}
        </span>
      </span>
      {!is_read && <span role="img" aria-label="Belum dibaca" className="mt-1.5 size-2 shrink-0 rounded-full bg-[#4e5bd6]" />}
    </button>
  )
}
