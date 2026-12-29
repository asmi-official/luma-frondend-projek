import type { Debt } from '../../api/debt'
import { formatShortMonthDate } from '../../utils/date'
import type { StatusPillTone } from '../global/StatusPill'

/** From here on the due date asks for attention */
const SOON_DAYS = 3

export function debtStatusOf({ has_proof, days_past, balance_due }: Pick<Debt, 'has_proof' | 'days_past' | 'balance_due'>): { label: string; tone: StatusPillTone } {
  if (has_proof) return { label: 'Bukti Perlu Dicek', tone: 'purple' }
  if (days_past === null) return { label: balance_due === 'after_delivery' ? 'Belum Dihitung' : 'Belum Dibayar', tone: 'gray' }
  if (days_past > 0) return { label: `Telat ${days_past} Hari`, tone: 'red' }
  if (days_past === 0) return { label: 'Hari Ini', tone: 'amber' }
  return { label: `${-days_past} Hari Lagi`, tone: -days_past <= SOON_DAYS ? 'amber' : 'gray' }
}

export function describeDueDate({ due_date, balance_due }: Pick<Debt, 'due_date' | 'balance_due'>) {
  if (due_date) return formatShortMonthDate(due_date)
  if (balance_due === 'after_delivery') return 'Setelah barang diterima'
  return balance_due === 'before_shipping' ? 'Sebelum barang dikirim' : 'Tanpa jatuh tempo'
}
