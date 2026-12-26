import { PAYMENT_METHOD_LABELS, type PaymentMethod } from '../../pages/kasir/types'
import { TRANSACTION_STATUS_LABELS, type TransactionStatus } from '../../pages/riwayat-transaksi/types'
import StatusPill, { type StatusPillTone } from '../global/StatusPill'
import { PAYMENT_METHOD_ICONS } from '../kasir/paymentMethodIcons'

const STATUS_TONES: Record<TransactionStatus, StatusPillTone> = { paid: 'green', pending: 'purple', cancelled: 'red', refunded: 'amber' }

/** The status, and "Tes" for a sale paid through Midtrans Sandbox */
export function TransactionStatusBadge({ status, isTest }: { status: TransactionStatus; isTest: boolean }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <StatusPill tone={STATUS_TONES[status]}>{TRANSACTION_STATUS_LABELS[status]}</StatusPill>
      {isTest && <StatusPill tone="amber">Tes</StatusPill>}
    </span>
  )
}

/** "Tunai" / "QRIS" with the same icon as the cashier's method picker */
export function PaymentMethodChip({ method }: { method: PaymentMethod }) {
  const Icon = PAYMENT_METHOD_ICONS[method]
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f7f8fc] px-2.5 py-1 text-xs leading-[1.4] font-medium whitespace-nowrap text-[#4d5057]">
      <Icon size={14} className="text-[#4e5bd6]" />
      {PAYMENT_METHOD_LABELS[method]}
    </span>
  )
}
