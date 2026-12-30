import type { DebitNote, DebitNoteDetail, Repayment, RepaymentMethod } from '../../api/debitNote'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatShortMonthDate } from '../../utils/date'
import { formatQuantity } from '../../utils/quantity'
import type { StatusPillTone } from '../global/StatusPill'

export const METHOD_LABEL: Record<RepaymentMethod, string> = { transfer: 'Transfer', offset: 'Potong tagihan', goods: 'Barang' }

export const waitingRepayment = ({ payments }: Pick<DebitNote, 'payments'>) => payments.find(({ status }) => status === 'waiting') ?? null

export function notePill(note: Pick<DebitNote, 'status' | 'payments' | 'paid_amount'>): { label: string; tone: StatusPillTone } {
  const waiting = waitingRepayment(note)
  if (note.status === 'proposed') return { label: 'Menunggu Supplier', tone: 'amber' }
  if (note.status === 'revising') return { label: 'Minta Diubah', tone: 'red' }
  if (note.status === 'paid') return { label: 'Lunas', tone: 'green' }
  if (note.status === 'cancelled') return { label: 'Dibatalkan', tone: 'red' }
  if (waiting) return { label: waiting.method === 'goods' ? 'Menunggu Barang' : 'Cek Bukti', tone: 'purple' }
  return { label: note.paid_amount > 0 ? 'Belum Lunas, Sebagian' : 'Resmi, Belum Lunas', tone: 'teal' }
}

/** "25 botol" for free products, else the money */
export const formatClaim = ({ quantity, amount, promo }: Pick<DebitNote, 'quantity' | 'amount' | 'promo'>) =>
  quantity === null ? formatRupiahWithPrefix(amount) : `${formatQuantity(quantity)} ${promo!.free_product!.unit}`

/** What of the claim is still open, with its worth in money because free products can also be paid for */
export function formatRemaining({ remaining, remaining_quantity, promo }: Pick<DebitNote, 'remaining' | 'remaining_quantity' | 'promo'>) {
  const money = formatRupiahWithPrefix(remaining)
  return remaining_quantity ? `${formatQuantity(remaining_quantity)} ${promo!.free_product!.unit}, atau ${money}` : money
}

/** What it is for: a promo with its orders, or a wrong price or cost of one purchase order */
export function claimFacts(note: Pick<DebitNoteDetail, 'promo' | 'quantity' | 'amount' | 'usages' | 'subject' | 'type' | 'items' | 'agreement' | 'description'>): [string, string][] {
  const { promo, subject, type, items, agreement, description } = note
  if (promo) {
    return [
      ['Klaim', promo.name],
      ['Surat Promo', promo.promo_no],
      ['Dipakai di', `${note.usages.length} Sales Order`],
      ...(note.quantity === null ? [] : [['Barang gratis', formatClaim(note)] as [string, string]]),
    ]
  }
  const agreements = [...new Set([agreement, ...items.map((item) => item.agreement)].flatMap((basis) => (basis ? [basis.agreement_no] : [])))]
  return [
    ['Untuk', subject.name],
    ['PO', subject.ref],
    ...(agreements.length > 0 ? [['Kesepakatan', agreements.join(', ')] as [string, string]] : []),
    ...(type === 'price' && description ? [['Penjelasan', description] as [string, string]] : []),
  ]
}

/** The list only has room for what sets it apart: the order of a wrong price, else its name */
export const describeSubject = ({ type, subject }: Pick<DebitNote, 'type' | 'subject'>) => (type === 'price' ? subject.ref : subject.name)

/** One accepted repayment, in one line */
export function describeRepayment({ method, purchase_order, accepted_quantity, accepted_amount }: Repayment, unit: string) {
  if (method === 'goods') return `${formatQuantity(accepted_quantity ?? 0)} ${unit} sudah diterima`
  const money = formatRupiahWithPrefix(accepted_amount ?? 0)
  return method === 'offset' ? `${money}, dipotong dari ${purchase_order?.po_no}` : `${money}, transfer`
}

/** Who did what until the claim was paid, both parties together */
export function noteSteps(note: DebitNote) {
  return [
    ...note.history.map(({ type, by, at }) => ({ label: type === 'proposed' ? 'Diterbitkan' : 'Minta diubah oleh supplier', by, at })),
    { label: 'Klaim disetujui supplier', by: note.approved_by, at: note.approved_at },
    ...note.payments.flatMap(({ method, status, sent_by, created_at, decided_by, decided_at }) => {
      const subject = method === 'goods' ? 'Barang' : 'Bukti'
      return [
        { label: method === 'goods' ? 'Pengiriman barang dikabarkan' : 'Bukti dikirim', by: sent_by, at: created_at },
        { label: `${subject} ${status === 'rejected' ? 'tidak sesuai, dicek' : 'disetujui'}`, by: decided_by, at: decided_at },
      ]
    }),
    { label: 'Dibatalkan', by: note.cancelled_by, at: note.cancelled_at },
  ]
}

export const describePayBy = (day: string) => `Paling lambat ${formatShortMonthDate(day)}`
