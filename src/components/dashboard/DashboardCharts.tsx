import type { DashboardData } from '../../api/dashboard'
import type { PeriodSelection } from '../../utils/period'
import { formatCompactRupiah, formatRupiahWithPrefix } from '../../utils/currency'
import type { ChartPoint } from '../global/charts/AreaTrendChart'
import AreaTrendChart from '../global/charts/AreaTrendChart'
import ColumnChart from '../global/charts/ColumnChart'
import { DashboardCard } from './DashboardCard'
import { capitalize, periodPhrase, periodShort, toChartPoints, unitText } from './dashboardText'

type ChartCardProps = { dashboard: DashboardData; period: PeriodSelection }

function NoSales() {
  return <p className="flex flex-1 items-center justify-center py-14 text-center text-[13px] text-[#8f99a7]">Belum ada penjualan di periode ini</p>
}

export function SalesTrendCard({ dashboard, period }: ChartCardProps) {
  const { unit } = dashboard.period
  const points = toChartPoints(dashboard.series, unit)
  const subtitle = `${capitalize(periodPhrase(period))}, ${unitText(unit)}`

  return (
    <DashboardCard
      title="Tren Penjualan"
      subtitle={subtitle}
      action={
        <span className="flex shrink-0 items-center gap-2 text-xs leading-[18px] text-[#6a7789]">
          <span className="h-0.5 w-3 rounded bg-[#4e5bd6]" />
          {periodShort(period)}
        </span>
      }
    >
      {points.some((point) => point.value !== 0) ? (
        <div className="pt-5">
          <AreaTrendChart
            data={points}
            formatAxis={(value) => formatCompactRupiah(value)}
            formatValue={formatRupiahWithPrefix}
            ariaLabel={`Grafik tren penjualan, ${subtitle}`}
          />
        </div>
      ) : (
        <NoSales />
      )}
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

export function PeakHoursCard({ dashboard, period }: ChartCardProps) {
  const hours = dashboard.hours.map((point) => ({ label: String(point.hour).padStart(2, '0'), value: point.count }))

  return (
    <DashboardCard title="Jam Tersibuk" subtitle={`Transaksi per jam, ${periodPhrase(period)}`}>
      {hours.length > 0 ? (
        <>
          <div className="py-2">
            <ColumnChart
              data={hours}
              colorOf={peakColor}
              formatValue={(value) => `${value} transaksi`}
              formatLabel={(label) => `Pukul ${label}.00`}
              ariaLabel={`Grafik jumlah transaksi per jam, ${periodPhrase(period)}`}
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
        </>
      ) : (
        <NoSales />
      )}
    </DashboardCard>
  )
}
