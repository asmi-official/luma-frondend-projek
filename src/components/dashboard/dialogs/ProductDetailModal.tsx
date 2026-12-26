import { WandSparkles } from 'lucide-react'
import { useDashboardProduct, type DashboardScope, type ProductSales } from '../../../api/dashboard'
import { getApiErrorMessage } from '../../../lib/apiError'
import { formatCompactRupiah, formatNumber, formatRupiahWithPrefix } from '../../../utils/currency'
import AreaTrendChart from '../../global/charts/AreaTrendChart'
import DialogPanel from '../../global/DialogPanel'
import { compareLabel, formatPercent, periodPhrase, toChartPoints } from '../dashboardText'
import { Pill } from './dialogParts'

type ProductDetailModalProps = {
  product: ProductSales
  scope: DashboardScope
  onClose: () => void
}

function suggestion({ name, growth_percent: growth }: ProductSales) {
  if (growth === null) return `${name} belum terjual di periode sebelumnya. Lihat lagi penjualannya setelah beberapa hari.`
  return growth >= 0
    ? `Penjualan ${name} bertahan atau naik. Pastikan stok dan bahannya cukup, dan tampilkan di urutan yang mudah dilihat pembeli.`
    : `Penjualan ${name} turun ${formatPercent(Math.abs(growth))}. Coba promo atau paket, atau cek lagi harga dan kualitasnya.`
}

/** One product's sales in the period: totals, the curve per hour and a suggestion */
export function ProductDetailModal({ product, scope, onClose }: ProductDetailModalProps) {
  const { data, error } = useDashboardProduct(product.id, scope)
  const growth = product.growth_percent
  const isUp = growth !== null && growth >= 0
  const stats = [
    { label: 'Total Penjualan', value: formatRupiahWithPrefix(product.revenue), note: 'sebelum pajak' },
    { label: 'Jumlah Terjual', value: formatNumber(product.sold), note: periodPhrase(scope.period) },
    {
      label: 'Pertumbuhan',
      value: growth === null ? 'Baru' : `${isUp ? '+' : '−'}${formatPercent(Math.abs(growth))}`,
      note: growth === null ? 'belum ada pembanding' : compareLabel(scope.period),
      className: growth === null ? undefined : isUp ? 'text-[#19875a]' : 'text-[#a72131]',
    },
  ]

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={560}
      leading={
        <span className="flex size-[52px] shrink-0 items-center justify-center rounded-[14px] border border-[#e8eafc] bg-[#f7f8fd] text-xl font-semibold text-[#4e5bd6]">
          #{product.rank}
        </span>
      }
      title={product.name}
      subtitle={
        <span className="inline-flex pt-1">
          <Pill tone="blue">{product.category}</Pill>
        </span>
      }
    >
      <div className="flex flex-col gap-5 px-4 py-5 sm:px-7">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col rounded-[14px] bg-[#f7f8fd] p-3.5 first:col-span-2 sm:first:col-span-1">
              <p className="text-[11px] leading-[16.5px] font-medium text-[#8f99a7]">{stat.label}</p>
              <p className={`pt-1 text-base leading-6 font-bold ${stat.className ?? 'text-[#20242d]'}`}>{stat.value}</p>
              <p className="pt-0.5 text-[11px] leading-[16.5px] text-[#8f99a7]">{stat.note}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-sm leading-[21px] font-semibold text-[#20242d]">Penjualan per Jam</p>
          <div className="rounded-[14px] border border-[#f0f1f5] p-4">
            {data ? (
              <AreaTrendChart
                data={toChartPoints(data.hours, 'hour')}
                height={140}
                formatAxis={(value) => formatCompactRupiah(value, '')}
                formatValue={formatRupiahWithPrefix}
                ariaLabel={`Grafik penjualan ${product.name} per jam, ${periodPhrase(scope.period)}`}
              />
            ) : (
              <p className="flex h-[140px] items-center justify-center text-[13px] text-[#8f99a7]">
                {error ? getApiErrorMessage(error) : 'Memuat...'}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-[14px] border border-[#e8eafc] bg-[#f7f8fd] p-4">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#4e5bd6] shadow-[0_1px_1.5px_#0000001a,0_1px_1px_#0000001a]">
            <WandSparkles size={16} />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-[13px] leading-[19.5px] font-semibold text-[#20242d]">Saran</p>
            <p className="text-[12.5px] leading-[19px] text-[#6a7789]">
              {suggestion(product)}
            </p>
          </div>
        </div>
      </div>
    </DialogPanel>
  )
}
