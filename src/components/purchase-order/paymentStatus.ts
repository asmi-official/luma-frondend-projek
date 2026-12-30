import type { PurchasePayment, PurchasePaymentKind } from '../../api/purchaseOrder'
import type { StatusPillTone } from '../global/StatusPill'

export const PAYMENT_KIND_LABEL: Record<PurchasePaymentKind, string> = { full: 'Pembayaran', deposit: 'DP', final: 'Pelunasan' }

type PaymentState = Pick<PurchasePayment, 'state' | 'sent_at' | 'is_auto_confirmed'>

/** The supplier still has to check the money. Proof that never reached them holds nothing up */
export const isWaitingForSupplier = ({ state, sent_at }: Pick<PurchasePayment, 'state' | 'sent_at'>) => state === 'waiting' && sent_at !== null

export function proofStatusOf(payment: PaymentState): { label: string; tone: StatusPillTone } {
  if (payment.state === 'cancelled') return { label: 'Dibatalkan', tone: 'red' }
  if (payment.state === 'denied') return { label: 'Belum Diterima', tone: 'red' }
  if (payment.is_auto_confirmed) return { label: 'Dikonfirmasi Otomatis', tone: 'green' }
  if (payment.state === 'received') return { label: 'Diterima Supplier', tone: 'green' }
  return isWaitingForSupplier(payment) ? { label: 'Menunggu Supplier Cek', tone: 'amber' } : { label: 'Belum Terkirim', tone: 'gray' }
}
