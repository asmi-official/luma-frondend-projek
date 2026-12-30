import type { SupplyDashboard } from '../../../api/supplyDashboard'
import type { PeriodSelection } from '../../../utils/period'
import { formatRupiahWithPrefix } from '../../../utils/currency'
import PeriodDropdown from '../../global/PeriodDropdown'
import { DashboardCard } from '../DashboardCard'
import { TrendIndicator } from '../TrendIndicator'

type OrderSalesCardProps = { sales: NonNullable<SupplyDashboard['sales']>; period: PeriodSelection; onPeriodChange: (period: PeriodSelection) => void }

/** Paid Sales Orders of a period; the only figures of this tab that follow the period */
export function OrderSalesCard({ sales: { totals, top_customers }, period, onPeriodChange }: OrderSalesCardProps) {
  const figures = [
    { label: `Penjualan, ${totals.orders} SO lunas`, figure: totals.sales },
    { label: 'Estimasi Laba', figure: totals.profit },
  ]
  return (
    <DashboardCard title="Penjualan Sales Order" subtitle="Sudah termasuk di tab Penjualan" action={<PeriodDropdown value={period} onChange={onPeriodChange} />}>
      <div className="grid grid-cols-2 gap-3 pt-4">
        {figures.map(({ label, figure }) => (
          <div key={label} className="flex min-w-0 flex-col">
            <p className="text-xs leading-[18px] text-[#8f99a7]">{label}</p>
            <p className="text-lg leading-[1.4] font-semibold text-[#20242d]">{formatRupiahWithPrefix(figure.value)}</p>
            <TrendIndicator changePercent={figure.growth_percent} />
          </div>
        ))}
      </div>
      <p className="pt-4 pb-1 text-xs font-medium text-[#8f99a7]">Customer terbesar</p>
      <ol className="flex flex-col">
        {top_customers.map(({ name, orders, amount }) => (
          <li key={name} className="flex items-center gap-3 border-b border-[#f5f6f8] py-2 text-[13px] leading-[19.5px] last:border-b-0">
            <span className="min-w-0 flex-1 truncate font-medium text-[#20242d]">{name}</span>
            <span className="text-[#8f99a7]">{orders} SO</span>
            <span className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(amount)}</span>
          </li>
        ))}
      </ol>
    </DashboardCard>
  )
}
