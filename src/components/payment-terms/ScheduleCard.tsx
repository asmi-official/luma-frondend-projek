import { Check } from 'lucide-react'
import type { Installment } from '../../api/paymentTerms'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatShortMonthDate } from '../../utils/date'
import { formatDay } from '../toko/orderStatus'

function describe({ paid_at, due_date, due_note }: Installment) {
  if (paid_at) return `Dibayar ${formatDay(paid_at)}`
  return due_date ? `Jatuh tempo ${formatShortMonthDate(due_date)}` : due_note
}

/** What is paid and what still has to be paid, in order */
export function ScheduleCard({ schedule, isOverdue = false }: { schedule: Installment[]; isOverdue?: boolean }) {
  return (
    <section className="flex w-full flex-col gap-3 rounded-xl border border-[#ebedf1] bg-white p-4 text-[13px] leading-[1.5]">
      <h3 className="text-sm font-semibold text-[#20242d]">Jadwal bayar</h3>
      <ol className="flex flex-col gap-3">
        {schedule.map((row, index) => (
          <li key={index} className="flex items-start gap-3">
            <span className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${row.paid_at ? 'bg-[#e7f4ec] text-[#149042]' : 'bg-[#eceefb] text-[#4e5bd6]'}`}>
              {row.paid_at ? <Check size={14} aria-label="Sudah dibayar" /> : index + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-[#20242d]">{row.label}</span>
              <span className={isOverdue && row.due_date ? 'text-[#c83e50]' : 'text-[#6a7789]'}>{describe(row)}</span>
            </span>
            <span className="shrink-0 font-semibold text-[#20242d]">{formatRupiahWithPrefix(row.amount)}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
