import { ClipboardList, CalendarClock, CircleAlert, CircleCheck, CopyCheck, CopyX, LoaderCircle, Megaphone, MessageSquareText, PackageMinus, PackageX, ReceiptText, Scale, Undo2, type LucideIcon } from 'lucide-react'
import type { AppNotification, NotificationType } from '../../api/notification'
import { getNotificationPath } from '../../lib/notificationLink'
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
  SALES_ORDER_NEW: { icon: ClipboardList, color: PURPLE },
  SALES_ORDER_PAID: { icon: CircleCheck, color: GREEN },
  RETURN_APPROVED: { icon: CircleCheck, color: GREEN },
  RETURN_CHANGE_REQUESTED: { icon: MessageSquareText, color: AMBER },
  DELIVERY_RECEIPT: { icon: ReceiptText, color: AMBER },
  SALES_ORDER_TRANSFER: { icon: ReceiptText, color: AMBER },
  SALES_ORDER_DEPOSIT: { icon: CircleCheck, color: GREEN },
  SALES_ORDER_APPROVED: { icon: CircleCheck, color: GREEN },
  SALES_ORDER_CHANGE: { icon: MessageSquareText, color: AMBER },
  PAYABLE_DUE: { icon: CalendarClock, color: AMBER },
  PURCHASE_ORDER_APPROVED: { icon: CircleCheck, color: GREEN },
  PURCHASE_ORDER_CHANGE: { icon: MessageSquareText, color: AMBER },
  PURCHASE_PAYMENT_RECEIVED: { icon: CircleCheck, color: GREEN },
  PURCHASE_PAYMENT_DENIED: { icon: CircleAlert, color: RED },
  SALES_ORDER_DOUBLE_PAID: { icon: CircleAlert, color: RED },
  TRADE_PROMO_WAITING: { icon: CalendarClock, color: AMBER },
  TRADE_PROMO_APPROVED: { icon: CircleCheck, color: GREEN },
  TRADE_PROMO_CHANGE: { icon: MessageSquareText, color: AMBER },
  TRADE_PROMO_STOPPED: { icon: CircleAlert, color: RED },
  TRADE_PROMO_CLAIM_DUE: { icon: CalendarClock, color: AMBER },
  SUPPLIER_AGREEMENT_APPROVED: { icon: CircleCheck, color: GREEN },
  SUPPLIER_AGREEMENT_CHANGE: { icon: MessageSquareText, color: AMBER },
  DEBIT_NOTE_APPROVED: { icon: CircleCheck, color: GREEN },
  DEBIT_NOTE_CHANGE: { icon: MessageSquareText, color: AMBER },
  DEBIT_NOTE_PAYMENT: { icon: ReceiptText, color: AMBER },
  CREDIT_NOTE_REVIEW: { icon: ReceiptText, color: AMBER },
  CREDIT_NOTE_APPROVED: { icon: CircleCheck, color: GREEN },
  CREDIT_NOTE_CHANGE: { icon: MessageSquareText, color: AMBER },
  FEEDBACK_STATUS: { icon: MessageSquareText, color: PURPLE },
}

type NotificationRowProps = {
  notification: AppNotification
  onOpen: (notification: AppNotification) => void
  onRead: (id: string) => void
}

/** The card itself is not clickable, so reading and scrolling on a phone never opens another page by accident */
export default function NotificationRow({ notification, onOpen, onRead }: NotificationRowProps) {
  const { id, type, title, message, company, is_read, created_at } = notification
  // A type added to the backend later still shows, with the general icon
  const { icon: Icon, color } = STYLES[type] ?? STYLES.FEEDBACK_STATUS
  const hasDetail = getNotificationPath(notification) !== null

  return (
    <article className={`flex w-full items-start gap-3 rounded-xl border p-3 ${is_read ? 'border-[#ebedf1] bg-white' : 'border-[#dfe3fb] bg-[#f6f8ff]'}`}>
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${color}`}>
        <Icon size={20} strokeWidth={1.75} aria-hidden className={Icon === LoaderCircle ? 'animate-spin' : undefined} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-[13px] leading-[1.4] font-semibold text-[#20242d]">{title}</h4>
          {!is_read && <span role="img" aria-label="Belum dibaca" className="mt-1.5 size-2 shrink-0 rounded-full bg-[#4e5bd6]" />}
        </div>
        <p className="text-xs leading-[1.5] break-words text-[#6a7789]">{message}</p>
        <p className="text-[11px] leading-[1.4] text-[#8f99a7]">
          {[formatLastUpdated(created_at), company?.company_name].filter(Boolean).join(' · ')}
        </p>
        {(hasDetail || !is_read) && (
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {hasDetail && (
              <button
                type="button"
                onClick={() => onOpen(notification)}
                aria-label={`Lihat Detail: ${title}`}
                className="h-9 rounded-lg border border-[#4e5bd6] bg-[#fdfeff] px-3 text-xs font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
              >
                Lihat Detail
              </button>
            )}
            {!is_read && (
              <button type="button" onClick={() => onRead(id)} className="h-9 px-2 text-xs font-medium text-[#6a7789] hover:text-[#20242d]">
                Tandai dibaca
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
