import type { CashWindow } from '../../../api/supplyDashboard'
import { formatRupiahWithPrefix } from '../../../utils/currency'
import { DashboardCard } from '../DashboardCard'

const IN_COLOR = '#4e5bd6'
const OUT_COLOR = '#f0a35e'

const LABELS: Record<CashWindow['key'], string> = {
  late: 'Sudah telat',
  week: '7 hari ke depan',
  next_week: '8 sampai 14 hari lagi',
  later: 'Lebih dari 14 hari',
  none: 'Belum ada tanggal',
}

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-2.5 min-w-0 flex-1">
        {value > 0 && <div className="h-full rounded-r" style={{ width: `${(value / max) * 100}%`, backgroundColor: color }} />}
      </div>
      <span className="w-[92px] shrink-0 text-right text-xs leading-[18px] font-medium text-[#20242d]">{formatRupiahWithPrefix(value)}</span>
    </div>
  )
}

/** Unpaid bills by due date, so a week in which more goes out than comes in is seen ahead */
export function CashCard({ cash, hasSales }: { cash: CashWindow[]; hasSales: boolean }) {
  const max = Math.max(...cash.flatMap(({ incoming, outgoing }) => [incoming, outgoing]), 1)
  const legend = [...(hasSales ? [{ label: 'Akan masuk (piutang)', color: IN_COLOR }] : []), { label: 'Harus dibayar (hutang)', color: OUT_COLOR }]

  return (
    <DashboardCard title={hasSales ? 'Uang Masuk dan Keluar' : 'Yang Harus Dibayar'} subtitle="Tagihan yang belum lunas, menurut jatuh temponya">
      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-3">
        {legend.map(({ label, color }) => (
          <span key={label} className="flex items-center gap-1.5 text-xs text-[#6a7789]">
            <span className="size-2.5 rounded" style={{ backgroundColor: color }} />
            {label}
          </span>
        ))}
      </div>
      <ul className="flex flex-col gap-4 pt-4">
        {cash.map(({ key, incoming, outgoing }) => (
          <li key={key} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
            <span className="flex shrink-0 items-center gap-2 text-[13px] leading-[19.5px] text-[#6a7789] sm:w-[150px] sm:flex-col sm:items-start sm:gap-0">
              {LABELS[key]}
              {hasSales && key !== 'none' && outgoing > incoming && (
                <span className="text-xs font-semibold text-[#c83e50]">Kurang {formatRupiahWithPrefix(outgoing - incoming)}</span>
              )}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              {hasSales && <Bar value={incoming} max={max} color={IN_COLOR} />}
              <Bar value={outgoing} max={max} color={OUT_COLOR} />
            </div>
          </li>
        ))}
      </ul>
    </DashboardCard>
  )
}
