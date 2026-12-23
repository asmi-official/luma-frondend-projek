import type { ChartPoint } from '../global/charts/AreaTrendChart'
import AreaTrendChart from '../global/charts/AreaTrendChart'
import ColumnChart from '../global/charts/ColumnChart'
import type { SalesTrend } from '../../pages/dashboard/types'
import { formatCompactRupiah, formatRupiahWithPrefix } from '../../utils/currency'
import { DashboardCard } from './DashboardCard'

export function SalesTrendCard({ trend }: { trend: SalesTrend }) {
  return (
    <DashboardCard
      title={trend.title}
      subtitle={trend.subtitle}
      action={
        <span className="flex shrink-0 items-center gap-2 text-xs leading-[18px] text-[#6a7789]">
          <span className="h-0.5 w-3 rounded bg-[#4e5bd6]" />
          {trend.legend}
        </span>
      }
    >
      <div className="pt-5">
        <AreaTrendChart
          data={trend.points}
          formatAxis={(value) => formatCompactRupiah(value)}
          formatValue={formatRupiahWithPrefix}
          ariaLabel={`Grafik ${trend.title.toLowerCase()}, ${trend.subtitle}`}
        />
      </div>
    </DashboardCard>
  )
}

const PEAK_LEGEND = [
  { label: 'Puncak', color: '#4e5bd6' },
  { label: 'Ramai', color: '#a5acec' },
  { label: 'Sepi', color: '#e8eaf6' },
]

/** Busiest hour = Puncak, at least half of it = Ramai, the rest = Sepi */
const peakColor = (point: ChartPoint, maxValue: number) =>
  point.value === maxValue ? PEAK_LEGEND[0].color : point.value >= maxValue / 2 ? PEAK_LEGEND[1].color : PEAK_LEGEND[2].color

export function PeakHoursCard({ hours }: { hours: ChartPoint[] }) {
  return (
    <DashboardCard title="Jam Tersibuk" subtitle="Transaksi per jam — hari ini">
      <div className="py-2">
        <ColumnChart
          data={hours}
          colorOf={peakColor}
          formatValue={(value) => `${value} transaksi`}
          formatLabel={(label) => `Pukul ${label}.00`}
          ariaLabel="Grafik jumlah transaksi per jam hari ini"
        />
      </div>
      <div className="flex items-center gap-4 py-2">
        {PEAK_LEGEND.map((item) => (
          <span key={item.label} className="flex items-center gap-1.5 text-[11px] leading-[16.5px] text-[#8f99a7]">
            <span className="size-2.5 rounded" style={{ backgroundColor: item.color }} />
            {item.label}
          </span>
        ))}
      </div>
    </DashboardCard>
  )
}
