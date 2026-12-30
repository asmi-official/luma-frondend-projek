import type { DebitNoteDetail } from '../../api/debitNote'
import { formatShortMonthDate } from '../../utils/date'
import FactList from '../global/FactList'
import MoneySummary from '../global/MoneySummary'
import { describeLimit } from '../supplier-agreement/agreementText'

/** What the business paid first, and what is left of it for its own account once the supplier paid back */
export function NoteExpense({ note: { expense, agreement, paid_amount } }: { note: DebitNoteDetail }) {
  if (!expense) return null
  const spent = Number(expense.total_amount)
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-[#20242d]">Pengeluaran kamu</h3>
      <FactList facts={[[expense.note ?? 'Pengeluaran', expense.purchase_number], ['Dibayar', formatShortMonthDate(expense.purchase_date)], ...(agreement ? [['Kesepakatan', describeLimit(agreement.max_amount === null ? null : Number(agreement.max_amount))] as [string, string]] : [])]} />
      <MoneySummary rows={[['Yang kamu bayar', spent], ['Diganti supplier', -paid_amount]]} total={['Jadi', spent - paid_amount]} />
    </section>
  )
}
