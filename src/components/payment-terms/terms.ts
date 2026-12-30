import type { BalanceDue, Installment, PaymentTerm, PaymentTerms, PaymentTermsPayload } from '../../api/paymentTerms'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { toIsoDate } from '../../utils/period'

/** The terms while they are written */
export type TermsDraft = {
  term: PaymentTerm
  /** Follows the total when it is a percentage; a typed amount stays what it is */
  deposit: { percent: number } | { amount: number }
  balanceDue: BalanceDue
  /** Null = untouched, so the usual days of the customer are used */
  tempoDays: number | null
  isRefundable: boolean
}

export const DEFAULT_TEMPO_DAYS = 30
const MAX_TEMPO_DAYS = 365

export const NEW_TERMS: TermsDraft = { term: 'full', deposit: { percent: 30 }, balanceDue: 'after_delivery', tempoDays: null, isRefundable: false }

export const toDraft = ({ payment_term, deposit_amount, balance_due, tempo_days }: PaymentTerms, isRefundable: boolean): TermsDraft => ({
  term: payment_term,
  deposit: deposit_amount === null ? NEW_TERMS.deposit : { amount: Number(deposit_amount) },
  balanceDue: balance_due ?? NEW_TERMS.balanceDue,
  tempoDays: tempo_days,
  isRefundable: payment_term === 'deposit' && isRefundable,
})

export const depositOf = ({ deposit }: Pick<TermsDraft, 'deposit'>, total: number) => ('amount' in deposit ? deposit.amount : Math.round((total * deposit.percent) / 100))

export const percentOf = ({ deposit }: Pick<TermsDraft, 'deposit'>, total: number) => ('percent' in deposit ? deposit.percent : total > 0 ? Math.round((deposit.amount / total) * 100) : 0)

/** The goods leave before they are paid for, so the rest is a debt */
export const isOnCredit = ({ term, balanceDue }: Pick<TermsDraft, 'term' | 'balanceDue'>) => term === 'tempo' || (term === 'deposit' && balanceDue === 'after_delivery')

/** Goods were received, and the money is past its date */
export const isOverdue = ({ paid_at, due_date }: { paid_at: string | null; due_date: string | null }) => !paid_at && due_date !== null && due_date < toIsoDate(new Date())

export type TermsField = 'deposit_amount' | 'tempo_days'

/** What is wrong with the terms. The API checks it again */
export function termsProblem(draft: TermsDraft, total: number): { field: TermsField; message: string } | null {
  if (draft.term === 'deposit') {
    const deposit = depositOf(draft, total)
    if (deposit <= 0) return { field: 'deposit_amount', message: 'DP wajib diisi' }
    if (deposit >= total) return { field: 'deposit_amount', message: 'DP harus lebih kecil dari totalnya. Kalau dibayar semua di muka, pilih Lunas' }
  }
  const days = draft.tempoDays ?? DEFAULT_TEMPO_DAYS
  return isOnCredit(draft) && (days < 1 || days > MAX_TEMPO_DAYS) ? { field: 'tempo_days', message: `Jatuh tempo harus 1 sampai ${MAX_TEMPO_DAYS} hari` } : null
}

export function toTermsPayload(draft: TermsDraft, total: number): PaymentTermsPayload {
  const { term, balanceDue, tempoDays } = draft
  return {
    payment_term: term,
    ...(term === 'deposit' && { deposit_amount: depositOf(draft, total), balance_due: balanceDue }),
    ...(isOnCredit(draft) && { tempo_days: tempoDays ?? DEFAULT_TEMPO_DAYS }),
  }
}

export type TermsWords = { full: string; deposit: string }

/** The schedule these terms lead to, before the order exists */
export function previewSchedule(draft: TermsDraft, total: number, words: TermsWords): Installment[] {
  const after = `${draft.tempoDays ?? DEFAULT_TEMPO_DAYS} hari setelah semua barang diterima`
  if (draft.term !== 'deposit') return [{ label: 'Bayar penuh', amount: total, due_date: null, due_note: draft.term === 'full' ? words.full : after }]
  const deposit = depositOf(draft, total)
  return [
    { label: 'DP', amount: deposit, due_date: null, due_note: words.deposit },
    { label: 'Pelunasan', amount: Math.max(0, total - deposit), due_date: null, due_note: draft.balanceDue === 'after_delivery' ? after : 'Sebelum barang dikirim' },
  ]
}

/** "DP Rp 3.510.000, sisanya tempo 30 hari" */
export function describeTerms({ payment_term, deposit_amount, balance_due, tempo_days }: PaymentTerms) {
  if (payment_term === 'full') return 'Lunas'
  if (payment_term === 'tempo') return `Tempo ${tempo_days} hari`
  return `DP ${formatRupiahWithPrefix(Number(deposit_amount))}, sisanya ${balance_due === 'after_delivery' ? `tempo ${tempo_days} hari` : 'sebelum dikirim'}`
}
