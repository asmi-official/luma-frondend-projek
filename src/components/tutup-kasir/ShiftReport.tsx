import type { CashierShiftReport } from '../../api/cashierShift'
import { formatRupiahWithPrefix } from '../../utils/currency'
import StatusPill from '../global/StatusPill'
import { describeDifference, formatShiftTime } from './format'

type Row = { label: string; value: string; isStrong?: boolean }

function Rows({ rows }: { rows: Row[] }) {
  return (
    <dl className="flex flex-col gap-2 text-sm leading-[1.4]">
      {rows.map(({ label, value, isStrong }) => (
        <div key={label} className={`flex items-start justify-between gap-4 ${isStrong ? 'font-semibold' : ''}`}>
          <dt className={isStrong ? 'text-[#20242d]' : 'text-[#6a7789]'}>{label}</dt>
          <dd className="text-right break-words text-[#20242d]">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** How the money in the drawer should add up, and what was counted */
export default function ShiftReport({ shift }: { shift: CashierShiftReport }) {
  const { label, tone } = describeDifference(shift.difference)
  const closer = shift.closer && shift.closer.id !== shift.cashier?.id ? ` oleh ${shift.closer.full_name}` : ''

  return (
    <div className="flex flex-col gap-4 p-4 sm:px-7 sm:py-5">
      <Rows
        rows={[
          { label: 'Kasir', value: shift.cashier?.full_name ?? '-' },
          { label: 'Cabang', value: shift.company?.company_name ?? '-' },
          { label: 'Dibuka', value: formatShiftTime(shift.opened_at) },
          { label: 'Ditutup', value: shift.closed_at ? `${formatShiftTime(shift.closed_at)}${closer}` : 'Belum' },
        ]}
      />

      <div className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-[#20242d]">Uang di Laci</h3>
          <StatusPill tone={tone}>{label}</StatusPill>
        </div>
        <Rows
          rows={[
            { label: 'Modal awal', value: formatRupiahWithPrefix(Number(shift.opening_cash)) },
            { label: 'Penjualan tunai', value: `+ ${formatRupiahWithPrefix(shift.cash_sales)}` },
            { label: 'Uang dikembalikan', value: `- ${formatRupiahWithPrefix(shift.cash_refunds)}` },
            { label: 'Seharusnya', value: formatRupiahWithPrefix(shift.expected_cash), isStrong: true },
            ...(shift.closing_cash === null
              ? []
              : [{ label: 'Hasil hitung', value: formatRupiahWithPrefix(Number(shift.closing_cash)), isStrong: true }]),
          ]}
        />
      </div>

      <Rows
        rows={[
          { label: 'Penjualan nontunai', value: formatRupiahWithPrefix(shift.non_cash_sales) },
          { label: 'Transaksi lunas', value: String(shift.transaction_count) },
          ...(shift.note ? [{ label: 'Catatan', value: shift.note }] : []),
        ]}
      />
    </div>
  )
}
