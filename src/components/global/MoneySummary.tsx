import { formatRupiahWithPrefix } from '../../utils/currency'

/** What is taken off is negative */
type MoneyRow = [label: string, amount: number]

const format = (amount: number) => (amount < 0 ? `-${formatRupiahWithPrefix(-amount)}` : formatRupiahWithPrefix(amount))

/** What was billed and what came in, with what is left of it below the line */
export default function MoneySummary({ rows, total }: { rows: MoneyRow[]; total: MoneyRow }) {
  return (
    <dl className="flex w-full flex-col gap-2 rounded-xl border border-[#ebedf1] bg-white px-4 py-3 text-[13px] leading-[1.5]">
      {rows.map(([label, amount], index) => (
        <div key={index} className="flex justify-between gap-4">
          <dt className="min-w-0 text-[#6a7789]">{label}</dt>
          <dd className="shrink-0 font-semibold text-[#20242d]">{format(amount)}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 border-t border-[#ebedf1] pt-2 text-sm font-semibold text-[#20242d]">
        <dt className="min-w-0">{total[0]}</dt>
        <dd className="shrink-0">{format(total[1])}</dd>
      </div>
    </dl>
  )
}
