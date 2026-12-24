import { ChevronDown, ChevronUp, TrendingDown, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { useDashboardProduct, type DashboardData, type DashboardScope, type ProductSales } from '../../../api/dashboard'
import { getApiErrorMessage } from '../../../lib/apiError'
import { formatNumber, formatRupiahWithPrefix } from '../../../utils/currency'
import DialogPanel from '../../global/DialogPanel'
import TextLink from '../../global/TextLink'
import { formatPercent, periodPhrase, pointTitle } from '../dashboardText'
import { Pill } from './dialogParts'

export type AttentionKind = 'inventory' | 'sales'

/** Coloured banner at the top of an attention popup */
function AlertBanner({ tone, icon, title, note }: { tone: 'amber' | 'red'; icon: ReactNode; title: ReactNode; note: string }) {
  const styles =
    tone === 'amber'
      ? { box: 'border-[#f5e2b8] bg-[#fff8e8]', icon: 'bg-[#fff1d6] text-[#d97706]', title: 'text-[#a16207]', note: 'text-[#8a6a35]' }
      : { box: 'border-[#f8d7da] bg-[#fef2f2]', icon: 'bg-[#fce7e7] text-[#a72131]', title: 'text-[#9f3038]', note: 'text-[#a65b61]' }
  return (
    <div className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 ${styles.box}`}>
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${styles.icon}`}>{icon}</span>
      <div className="flex min-w-0 flex-col">
        <p className={`text-[13px] leading-[19.5px] font-semibold ${styles.title}`}>{title}</p>
        <p className={`pt-0.5 text-xs leading-[18px] ${styles.note}`}>{note}</p>
      </div>
    </div>
  )
}

const TABLE_HEAD = 'bg-[#f7f8fc] text-xs leading-[18px] font-medium text-[#8f99a7]'

function InventoryContent({ lowStock }: { lowStock: DashboardData['low_stock'] }) {
  return (
    <div className="flex flex-col gap-3 px-4 py-5 sm:px-7">
      <AlertBanner
        tone="amber"
        icon={<TriangleAlert size={18} />}
        title={`${lowStock.count} produk stoknya tinggal 10 atau kurang`}
        note="Isi ulang stoknya supaya tidak habis saat jam ramai."
      />
      <div className="overflow-x-auto rounded-xl border border-[#f0f1f5]">
        <table className="w-full sm:min-w-[500px] text-left">
          <thead className={TABLE_HEAD}>
            <tr>
              <th className="px-2.5 py-3 sm:px-4 font-medium">Produk</th>
              <th className="px-2.5 py-3 hidden sm:table-cell sm:px-4 font-medium">Kategori</th>
              <th className="px-2.5 py-3 sm:px-4 text-right font-medium">Stok Saat Ini</th>
              <th className="px-2.5 py-3 sm:px-4 text-center font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {lowStock.items.map((item) => (
              <tr key={item.id} className="border-t border-[#f5f6f8]">
                <td className="px-2.5 py-3.5 sm:px-4 text-sm font-semibold text-[#20242d]">{item.name}</td>
                <td className="px-2.5 py-3.5 sm:px-4 hidden sm:table-cell text-[13px] text-[#6a7789]">{item.category}</td>
                <td className="px-2.5 py-3.5 sm:px-4 text-right text-[13px] font-semibold text-[#a72131]">{formatNumber(item.stock)} {item.unit}</td>
                <td className="px-2.5 py-3.5 sm:px-4 text-center">
                  <Pill tone={item.stock === 0 ? 'red' : 'amber'}>{item.stock === 0 ? 'Habis' : 'Menipis'}</Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#8f99a7]">
        {lowStock.count > lowStock.items.length && <span>Menampilkan {lowStock.items.length} stok paling sedikit</span>}
        <TextLink to="/product">Buka Produk</TextLink>
      </div>
    </div>
  )
}

const change = (current: number, previous: number) => (previous === 0 ? null : ((current - previous) / previous) * 100)

function SalesDropContent({ product, scope }: { product: ProductSales; scope: DashboardScope }) {
  const { data, error } = useDashboardProduct(product.id, scope)
  return (
    <div className="flex flex-col gap-3 px-4 py-5 sm:px-7">
      <AlertBanner
        tone="red"
        icon={<TrendingDown size={18} />}
        title={
          <>
            Penjualan {product.name} turun <span className="font-bold">{formatPercent(Math.abs(product.growth_percent ?? 0))}</span> dalam{' '}
            {periodPhrase(scope.period)}
          </>
        }
        note={`Terjual ${formatNumber(product.sold)}, sebelumnya ${formatNumber(product.previous_sold)}.`}
      />
      <div className="overflow-x-auto rounded-xl border border-[#f0f1f5]">
        <table className="w-full sm:min-w-[460px] text-left">
          <thead className={TABLE_HEAD}>
            <tr>
              <th className="pr-1.5 pl-2.5 py-3 sm:px-4 font-medium">Waktu</th>
              <th className="px-1.5 py-3 sm:px-4 text-right font-medium">Terjual</th>
              <th className="px-1.5 py-3 sm:px-4 text-right font-medium">Pendapatan</th>
              <th className="px-1.5 py-3 sm:px-4 text-center font-medium">Tren</th>
            </tr>
          </thead>
          <tbody>
            {!data && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[13px] text-[#8f99a7]">
                  {error ? getApiErrorMessage(error) : 'Memuat...'}
                </td>
              </tr>
            )}
            {data?.series.map((point, i) => {
              const percent = i === 0 ? null : change(point.count, data.series[i - 1].count)
              const isUp = percent !== null && percent > 0
              const Icon = isUp ? ChevronUp : ChevronDown
              return (
                <tr key={point.date ?? point.hour} className="border-t border-[#f5f6f8]">
                  <td className="pr-1.5 pl-2.5 py-3.5 sm:px-4 text-[13px] font-medium whitespace-nowrap text-[#20242d]">{pointTitle(point)}</td>
                  <td className="px-1.5 py-3.5 sm:px-4 text-right text-sm font-semibold text-[#20242d]">{formatNumber(point.count)}</td>
                  <td className="px-1.5 py-3.5 sm:px-4 text-right text-[13px] text-[#6a7789]">{formatRupiahWithPrefix(point.revenue)}</td>
                  <td className="px-1.5 py-3.5 sm:px-4 text-center text-xs font-medium">
                    {percent === null || percent === 0 ? (
                      <span className="text-[#8f99a7]">—</span>
                    ) : (
                      <span className={`inline-flex items-center gap-1 ${isUp ? 'text-[#19875a]' : 'text-[#a72131]'}`}>
                        <Icon size={16} />
                        {formatPercent(Math.abs(percent))}
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

type AttentionModalProps = {
  kind: AttentionKind | null
  onClose: () => void
  lowStock: DashboardData['low_stock']
  droppingProduct: ProductSales | null
  scope: DashboardScope
}

/** Popup behind each "Perlu Perhatian" item */
export function AttentionModal({ kind, onClose, lowStock, droppingProduct, scope }: AttentionModalProps) {
  if (kind === 'inventory') {
    return (
      <DialogPanel open onClose={onClose} width={580} title="Stok Menipis" subtitle="Produk aktif yang perlu diisi ulang">
        <InventoryContent lowStock={lowStock} />
      </DialogPanel>
    )
  }
  if (kind === 'sales' && droppingProduct) {
    return (
      <DialogPanel open onClose={onClose} width={580} title="Penjualan Turun" subtitle="Produk yang pendapatannya paling banyak berkurang">
        <SalesDropContent product={droppingProduct} scope={scope} />
      </DialogPanel>
    )
  }
  return null
}
