import { CalendarClock, Check, Clock, MessageCircle } from 'lucide-react'
import { whatsappUrl } from '../../lib/whatsapp'
import type { Transaction } from '../../pages/riwayat-transaksi/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import StatusPill from '../global/StatusPill'
import { PaymentMethodChip } from '../riwayat-transaksi/TransactionParts'
import { customerOrderNumber, OrderLabel } from './OrderLabel'
import { isPastDay, LATE_AFTER_MINUTES, minutesSince, waitingLabel } from './waiting'

type OpenOrderCardProps = {
  order: Transaction
  /** The clock of the page, so every card counts on together */
  now: number
  /** Only when orders of several branches are shown together */
  showBranch: boolean
  isSaving: boolean
  onView: () => void
  onDelivered: () => void
}

/** How long a retail order has waited, or the day a bulk order must be ready; red when it is late */
function DueChip({ order, now }: { order: Transaction; now: number }) {
  const readyBy = order.salesOrder?.readyBy
  const waiting = minutesSince(order.date, now)
  const isLate = readyBy ? isPastDay(readyBy, now) : waiting >= LATE_AFTER_MINUTES
  const Icon = readyBy ? CalendarClock : Clock
  return (
    <span
      className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${isLate ? 'bg-[#fdedef] text-[#a72131]' : 'bg-[#f7f8fc] text-[#4d5057]'}`}
    >
      <Icon size={14} />
      {readyBy ? `Siap ${new Date(readyBy).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}` : waitingLabel(waiting)}
    </span>
  )
}

/** One paid order still to be made or brought; every item is written out, because the kitchen works from this card */
export function OpenOrderCard({ order, now, showBranch, isSaving, onView, onDelivered }: OpenOrderCardProps) {
  const number = customerOrderNumber(order)
  const name = order.customer?.name ?? '-'
  const chat = whatsappUrl(order.customer?.phone, `Halo ${name}, tentang pesanan ${number} di ${order.branch}:`)

  return (
    <article className="flex w-full min-w-0 flex-col rounded-xl border border-[#ebedf1] bg-white leading-[1.4]">
      <button type="button" onClick={onView} aria-label={`Lihat detail pesanan ${number}`} className="flex w-full flex-1 flex-col gap-3 p-4 text-left">
        <span className="flex w-full items-center justify-between gap-3">
          <OrderLabel order={order} />
          <DueChip order={order} now={now} />
        </span>
        <span className="flex w-full min-w-0 flex-col">
          <span className={`font-bold text-[#4e5bd6] ${order.salesOrder ? 'text-base' : 'text-xl'}`}>{number}</span>
          <span className="truncate text-sm font-semibold text-[#20242d]">{name}</span>
          {showBranch && <span className="truncate text-xs text-[#8f99a7]">{order.branch}</span>}
        </span>

        <span className="flex w-full flex-1 flex-col gap-1.5 border-t border-[#f0f1f5] pt-3">
          {order.lines.map((line) => (
            <span key={line.id} className="flex items-start gap-2 text-sm text-[#20242d]">
              <span className="min-w-8 shrink-0 font-bold">{line.quantity.toLocaleString('id-ID')}×</span>
              <span className="min-w-0 break-words">{line.name}</span>
            </span>
          ))}
        </span>

        <span className="flex w-full flex-wrap items-center gap-2 border-t border-[#f0f1f5] pt-3">
          <span className="mr-auto text-sm font-semibold text-[#20242d]">{formatRupiahWithPrefix(order.total)}</span>
          <PaymentMethodChip method={order.method} />
          <StatusPill tone={order.isTest ? 'amber' : 'green'}>{order.isTest ? 'Tes' : 'Lunas'}</StatusPill>
        </span>
      </button>

      <div className="flex gap-2 px-4 pb-4">
        {chat && (
          <a
            href={chat}
            target="_blank"
            rel="noreferrer"
            aria-label={`Chat WhatsApp ${name}`}
            title="Chat WhatsApp"
            className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-[#c8e9d4] text-[#149042] hover:bg-[#e7f4ec]"
          >
            <MessageCircle size={18} />
          </a>
        )}
        <button
          type="button"
          onClick={onDelivered}
          disabled={isSaving}
          className="flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#4e5bd6] px-3 text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:opacity-60"
        >
          <Check size={18} />
          Sudah Dikirim
        </button>
      </div>
    </article>
  )
}
