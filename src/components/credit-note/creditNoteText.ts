import type { CreditNote, CreditNoteStatus, CreditType } from '../../api/creditNote'
import type { StatusPillTone } from '../global/StatusPill'
import { formatRupiahWithPrefix } from '../../utils/currency'

export const CREDIT_TYPES: { value: CreditType; label: string }[] = [
  { value: 'price', label: 'Harga' },
  { value: 'discount', label: 'Potongan' },
  { value: 'cost', label: 'Biaya' },
]

export const creditTypeLabel = (type: CreditType) => CREDIT_TYPES.find(({ value }) => value === type)!.label

/** Why the customer gets money off, in the words of the form */
export const CREDIT_REASONS: Record<CreditType, { title: string; description: string }> = {
  price: { title: 'Harga di invoice kemahalan', description: 'Harga di Sales Order lebih mahal dari yang disepakati' },
  discount: { title: 'Potongan menyusul', description: 'Potongan yang dijanjikan, tetapi belum masuk invoice' },
  cost: { title: 'Biaya yang ditalangi customer', description: 'Customer membayar dulu biaya yang kamu tanggung' },
}

const PILLS: Record<Exclude<CreditNoteStatus, 'balance' | 'transfer'>, { label: string; tone: StatusPillTone }> = {
  review: { label: 'Menunggu Owner', tone: 'amber' },
  proposed: { label: 'Menunggu Customer', tone: 'amber' },
  revising: { label: 'Customer Minta Diubah', tone: 'red' },
  done: { label: 'Selesai', tone: 'green' },
  cancelled: { label: 'Dibatalkan', tone: 'gray' },
}

/** A balance shows what is left of it, so nobody has to open it to know */
export function creditPill(note: Pick<CreditNote, 'status' | 'rest_balance' | 'transfer_amount'>): { label: string; tone: StatusPillTone } {
  if (note.status === 'balance') return note.rest_balance > 0 ? { label: `Saldo ${formatRupiahWithPrefix(note.rest_balance)}`, tone: 'purple' } : { label: 'Saldo Terpakai', tone: 'green' }
  if (note.status === 'transfer') return { label: 'Menunggu Transfer', tone: 'amber' }
  return PILLS[note.status]
}

/** What the money did once the customer agreed, or what it will do */
export function describeUse(note: Pick<CreditNote, 'approved_at' | 'bill_amount' | 'balance_amount' | 'transfer_amount' | 'excess_use'>): string {
  if (!note.approved_at) return note.excess_use === 'transfer' ? 'Memotong tagihan, sisanya ditransfer' : note.excess_use === 'balance' ? 'Memotong tagihan, sisanya jadi saldo' : 'Memotong sisa tagihan'
  const parts = [
    note.bill_amount > 0 && `tagihan -${formatRupiahWithPrefix(note.bill_amount)}`,
    note.balance_amount > 0 && `saldo ${formatRupiahWithPrefix(note.balance_amount)}`,
    note.transfer_amount > 0 && `transfer ${formatRupiahWithPrefix(note.transfer_amount)}`,
  ].filter(Boolean)
  const text = parts.join(', ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Who answered for each step, oldest first */
export const creditSteps = (note: CreditNote) => [
  { label: 'Dibuat', by: note.issued_by, at: note.created_at },
  ...(note.allowed_by && note.allowed_by !== note.issued_by ? [{ label: 'Diizinkan Owner', by: note.allowed_by, at: note.allowed_at }] : []),
  { label: 'Disetujui customer', by: note.approved_by, at: note.approved_at },
  ...(note.transfer_amount > 0 ? [{ label: 'Ditransfer', by: note.transferred_by, at: note.transferred_at }] : []),
  ...(note.cancelled_at ? [{ label: 'Dibatalkan', by: note.cancelled_by, at: note.cancelled_at }] : []),
]

/** "SO 0000031" from "SO/2027/K7QD/0000031", short enough for a card */
export const shortNo = (no: string) => {
  const parts = no.split('/')
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1]}` : no
}
