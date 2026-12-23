import { WandSparkles } from 'lucide-react'
import { getProductHourlySales } from '../../../pages/dashboard/dummyDetails'
import type { ProductSales } from '../../../pages/dashboard/types'
import { formatCompactRupiah, formatRupiah, formatRupiahWithPrefix } from '../../../utils/currency'
import AreaTrendChart from '../../global/charts/AreaTrendChart'
import DialogPanel from '../../global/DialogPanel'
import { Pill } from './dialogParts'

type ProductDetailModalProps = {
  product: (ProductSales & { rank: number }) | null
  onClose: () => void
}

/** One product's sales: totals, today's hourly curve and Luma's suggestion */
export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  if (!product) return null
  const isUp = product.changePercent >= 0
  const stats = [
    { label: 'Total Penjualan', value: `Rp${formatRupiah(product.revenue)}`, note: 'periode ini' },
    { label: 'Unit Terjual', value: `${formatRupiah(product.soldCount)} terjual`, note: 'transaksi' },
    {
      label: 'Pertumbuhan',
      value: `${isUp ? '+' : '−'}${Math.abs(product.changePercent)}%`,
      note: 'vs sebelumnya',
      className: isUp ? 'text-[#19875a]' : 'text-[#a72131]',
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
          <Pill tone={product.category === 'Minuman' ? 'blue' : 'amber'}>{product.category}</Pill>
        </span>
      }
    >
      <div className="flex flex-col gap-5 px-7 py-5">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col rounded-[14px] bg-[#f7f8fd] p-3.5">
              <p className="text-[11px] leading-[16.5px] font-medium text-[#8f99a7]">{stat.label}</p>
              <p className={`pt-1 text-base leading-6 font-bold ${stat.className ?? 'text-[#20242d]'}`}>{stat.value}</p>
              <p className="pt-0.5 text-[11px] leading-[16.5px] text-[#8f99a7]">{stat.note}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-sm leading-[21px] font-semibold text-[#20242d]">Tren Per Jam — Hari Ini</p>
          <div className="rounded-[14px] border border-[#f0f1f5] p-4">
            <AreaTrendChart
              data={getProductHourlySales(product)}
              height={140}
              formatAxis={(value) => formatCompactRupiah(value, '')}
              formatValue={formatRupiahWithPrefix}
              ariaLabel={`Grafik penjualan ${product.name} per jam hari ini`}
            />
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-[14px] border border-[#e8eafc] bg-[#f7f8fd] p-4">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#4e5bd6] shadow-[0_1px_1.5px_#0000001a,0_1px_1px_#0000001a]">
            <WandSparkles size={16} />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-[13px] leading-[19.5px] font-semibold text-[#20242d]">Rekomendasi Luma</p>
            <p className="text-[12.5px] leading-[19px] text-[#6a7789]">
              {isUp
                ? `${product.name} menunjukkan tren positif. Pertimbangkan untuk meningkatkan stok bahan baku dan tambah sebagai pilihan utama di menu digital Anda.`
                : `Penjualan ${product.name} turun ${Math.abs(product.changePercent)}%. Pertimbangkan promo, bundling, atau evaluasi harga dan kualitas produk.`}
            </p>
          </div>
        </div>
      </div>
    </DialogPanel>
  )
}
