import { Star } from 'lucide-react'
import { useProductSalesAnalytics, type Product, type ProductSalesAnalytics } from '../../api/product'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatCompactRupiah } from '../../utils/currency'
import DrawerPanel from '../global/DrawerPanel'

// Same order as average_per_weekday: Monday first
const WEEKDAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
const MAX_BAR_HEIGHT = 100

type ProductSalesAnalyticsDrawerProps = {
  product: Product | null
  onClose: () => void
}

export default function ProductSalesAnalyticsDrawer({ product, onClose }: ProductSalesAnalyticsDrawerProps) {
  const { data, error } = useProductSalesAnalytics(product?.id ?? null)
  const analytics = data?.data

  return (
    <DrawerPanel
      open={product !== null}
      onClose={onClose}
      title="Analitik Penjualan"
      description={product && `${product.name} - 30 hari terakhir`}
      width={440}
    >
      <div className="flex w-full flex-col gap-[22px] p-4 sm:p-6">
        {analytics && product ? (
          <AnalyticsContent analytics={analytics} unit={product.unit} />
        ) : (
          <p className="py-10 text-center text-sm text-[#8f99a7]">{error ? getApiErrorMessage(error) : 'Memuat...'}</p>
        )}
      </div>
    </DrawerPanel>
  )
}

function AnalyticsContent({ analytics, unit }: { analytics: ProductSalesAnalytics; unit: string }) {
  const { category_rank: rank, category } = analytics

  return (
    <>
      <div className="flex w-full items-stretch gap-3">
        <StatCard
          label="Terjual"
          value={`${analytics.sold.toLocaleString('id-ID')} ${unit}`}
          growthPercent={analytics.sold_growth_percent}
        />
        <StatCard
          label="Pendapatan"
          value={formatCompactRupiah(analytics.revenue, 'Rp ')}
          growthPercent={analytics.revenue_growth_percent}
        />
      </div>

      {rank === null ? (
        <p className="rounded-[10px] bg-[#f6f7f9] px-3.5 py-3 text-xs leading-[1.4] text-[#6a7789]">
          Belum ada penjualan lunas untuk produk ini dalam 30 hari terakhir.
        </p>
      ) : (
        <>
          <WeekdayChart averages={analytics.average_per_weekday} />
          <div className="flex w-full items-center gap-2.5 rounded-[10px] bg-[#e9f6f1] px-3.5 py-3 text-[#1fa971]">
            <Star size={18} className="shrink-0" />
            <p className="flex-1 text-xs leading-[1.4] font-medium">
              Produk terlaris ke-{rank} di kategori {category} dalam 30 hari terakhir
            </p>
          </div>
        </>
      )}
    </>
  )
}

function StatCard({ label, value, growthPercent }: { label: string; value: string; growthPercent: number | null }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-start gap-1 rounded-[10px] bg-[#f6f7f9] px-3.5 py-3">
      <p className="text-xs text-[#8f99a7]">{label}</p>
      <p className="text-base font-semibold text-[#20242d]">{value}</p>
      <GrowthText percent={growthPercent} />
    </div>
  )
}

function GrowthText({ percent }: { percent: number | null }) {
  if (percent === null) return <p className="text-xs text-[#8f99a7]">Belum ada pembanding</p>
  const color = percent > 0 ? 'text-[#1fa971]' : percent < 0 ? 'text-[#d1293d]' : 'text-[#8f99a7]'
  return (
    <p className={`text-xs leading-[1.4] font-medium ${color}`}>
      {percent > 0 ? '+' : ''}
      {percent.toLocaleString('id-ID')}% vs 30 hari sebelumnya
    </p>
  )
}

function WeekdayChart({ averages }: { averages: number[] }) {
  const highest = Math.max(...averages)
  const busiestDay = averages.indexOf(highest)

  return (
    <div className="flex w-full flex-col gap-1">
      <p className="text-sm font-semibold text-[#20242d]">Tren Penjualan Harian</p>
      <p className="text-xs leading-[1.4] text-[#8f99a7]">
        Rata-rata terjual per hari. Paling ramai hari {WEEKDAYS[busiestDay]}.
      </p>
      <div className="flex w-full items-end gap-2 pt-3">
        {averages.map((average, index) => (
          <div key={WEEKDAYS[index]} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <span className="text-[11px] text-[#6a7789]">{average.toLocaleString('id-ID')}</span>
            <div
              className={`w-5 rounded ${index === busiestDay ? 'bg-[#4e5bd6]' : 'bg-[#dfe2f8]'}`}
              // At least 2px, so a day without sales still shows its place
              style={{ height: `${Math.max(2, (average / highest) * MAX_BAR_HEIGHT)}px` }}
            />
            <span className="text-[11px] text-[#8f99a7]">{WEEKDAYS[index].slice(0, 3)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
