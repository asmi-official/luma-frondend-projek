import { Eye } from 'lucide-react'
import type { ReactNode } from 'react'
import type { CashierShiftReport } from '../../api/cashierShift'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ListItemCard from '../global/ListItemCard'
import ResponsiveList from '../global/ResponsiveList'
import StatusPill from '../global/StatusPill'
import { describeDifference, formatShiftTime } from './format'

type ShiftTableProps = {
  rows: CashierShiftReport[]
  /** Loading, error or empty state; replaces the rows */
  message?: ReactNode
  onView: (shift: CashierShiftReport) => void
}

const COLUMNS = 'grid grid-cols-[repeat(2,minmax(0,1.1fr))_repeat(5,minmax(0,1fr))_minmax(0,1.3fr)_40px] items-center gap-3 px-4'

function DifferencePill({ difference }: { difference: number | null }) {
  const { label, tone } = describeDifference(difference)
  return <StatusPill tone={tone}>{label}</StatusPill>
}

const cashierName = (shift: CashierShiftReport) => shift.cashier?.full_name ?? '-'
const countedCash = (shift: CashierShiftReport) => (shift.closing_cash === null ? '-' : formatRupiahWithPrefix(Number(shift.closing_cash)))

/** Who held the drawer, when, and whether the money was right */
export default function ShiftTable({ rows, message, onView }: ShiftTableProps) {
  const cards = rows.map((shift) => (
    <ListItemCard
      key={shift.id}
      heading={cashierName(shift)}
      badge={<DifferencePill difference={shift.difference} />}
      onView={() => onView(shift)}
      viewLabel={`Lihat laporan kasir ${cashierName(shift)}`}
      fields={[
        { label: 'Dibuka', value: formatShiftTime(shift.opened_at) },
        { label: 'Ditutup', value: shift.closed_at ? formatShiftTime(shift.closed_at) : '-' },
        { label: 'Seharusnya', value: formatRupiahWithPrefix(shift.expected_cash) },
        { label: 'Hasil hitung', value: countedCash(shift) },
      ]}
    >
      <span className="truncate text-xs leading-[1.4] text-[#8f99a7]">{shift.company?.company_name ?? '-'}</span>
    </ListItemCard>
  ))

  return (
    <ResponsiveList cards={cards} message={message}>
      <div className={`${COLUMNS} h-[41px] border-b border-[#ebedf1] bg-[#fafafb] text-xs font-medium whitespace-nowrap text-[#797c81]`}>
        <p>Kasir</p>
        <p>Cabang</p>
        <p>Dibuka</p>
        <p>Ditutup</p>
        <p className="text-right">Penjualan Tunai</p>
        <p className="text-right">Seharusnya</p>
        <p className="text-right">Hasil Hitung</p>
        <p>Selisih</p>
        <p className="text-center">Aksi</p>
      </div>
      {rows.map((shift, i) => (
        <div key={shift.id} className={`${COLUMNS} min-h-[56px] py-2.5 text-[13px] leading-[1.4] text-[#20242d] ${i % 2 ? 'bg-[#fafafb]' : 'bg-white'}`}>
          <p className="truncate font-medium">{cashierName(shift)}</p>
          <p className="truncate text-[#6a7789]">{shift.company?.company_name ?? '-'}</p>
          <p className="whitespace-nowrap">{formatShiftTime(shift.opened_at)}</p>
          <p className="whitespace-nowrap">{shift.closed_at ? formatShiftTime(shift.closed_at) : '-'}</p>
          <p className="text-right whitespace-nowrap">{formatRupiahWithPrefix(shift.cash_sales)}</p>
          <p className="text-right whitespace-nowrap">{formatRupiahWithPrefix(shift.expected_cash)}</p>
          <p className="text-right whitespace-nowrap">{countedCash(shift)}</p>
          <p>
            <DifferencePill difference={shift.difference} />
          </p>
          <button
            type="button"
            onClick={() => onView(shift)}
            aria-label={`Lihat laporan kasir ${cashierName(shift)}`}
            className="flex size-8 items-center justify-center justify-self-center rounded-lg border border-[#ebedf1] bg-white text-[#6a7789] hover:bg-[#f7f8fc]"
          >
            <Eye size={16} />
          </button>
        </div>
      ))}
    </ResponsiveList>
  )
}
