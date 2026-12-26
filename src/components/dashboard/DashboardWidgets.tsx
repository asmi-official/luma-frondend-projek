import { TriangleAlert, WandSparkles } from 'lucide-react'
import type { BranchActivity } from '../../api/cabang'
import type { DashboardData, OpportunityId, ProductSales } from '../../api/dashboard'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import { formatLastUpdated } from '../../utils/relativeTime'
import TextLink from '../global/TextLink'
import { DashboardCard } from './DashboardCard'
import { formatPercent } from './dashboardText'
import { ACTIVITY_STYLES } from './dialogs/activityStyles'
import type { AttentionKind } from './dialogs/AttentionModals'
import { Pill } from './dialogs/dialogParts'
import { InsightContent, type InsightQuery } from './InsightContent'
import type { Opportunity } from './opportunities'
import { TrendIndicator } from './TrendIndicator'

const NOTE_CLASS = 'py-8 text-center text-[13px] text-[#8f99a7]'

export function AiInsightCard({ query, onOpenAnalysis }: { query: InsightQuery; onOpenAnalysis: () => void }) {
  return (
    <section className="flex flex-col gap-4 self-start rounded-2xl bg-[#edeffb] p-5">
      <div className="flex items-center gap-2.5">
        <span className="flex size-7 items-center justify-center rounded-lg bg-white text-[#4e5bd6] shadow-[0_1px_1.5px_#0000001a,0_1px_1px_#0000001a]">
          <WandSparkles size={16} />
        </span>
        <h2 className="text-[15px] leading-[22.5px] font-semibold text-[#20242d]">Insight dari Luma</h2>
      </div>
      <InsightContent query={query} />
      {query.insight?.status === 'done' && <TextLink onClick={onOpenAnalysis}>Lihat Analisis Lengkap</TextLink>}
    </section>
  )
}

type TopProductsCardProps = {
  products: ProductSales[]
  periodShort: string
  onSeeAll: () => void
  onSelect: (product: ProductSales) => void
}

export function TopProductsCard({ products, periodShort, onSeeAll, onSelect }: TopProductsCardProps) {
  return (
    <DashboardCard title="Produk / Layanan Terlaris" titleSuffix={`(${periodShort})`} action={<TextLink onClick={onSeeAll}>Lihat Semua</TextLink>}>
      {products.length === 0 && <p className={NOTE_CLASS}>Belum ada produk terjual di periode ini</p>}
      <ol className="flex flex-col pt-4">
        {products.map((product) => (
          <li key={product.id} className="border-b border-[#f5f6f8] last:border-b-0">
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left hover:bg-[#fafbff]"
            >
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[#f2f3f7] text-[11px] font-semibold text-[#8f99a7]">
              {product.rank}
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate text-sm leading-[21px] font-semibold text-[#20242d]">{product.name}</p>
              <p className="text-xs leading-[18px] text-[#8f99a7]">{formatNumber(product.sold)} terjual</p>
            </div>
            <div className="flex shrink-0 flex-col items-end">
              <p className="text-sm leading-[21px] font-semibold text-[#20242d]">{formatRupiahWithPrefix(product.revenue)}</p>
              <TrendIndicator changePercent={product.growth_percent} />
            </div>
            </button>
          </li>
        ))}
      </ol>
    </DashboardCard>
  )
}

type OpportunitiesSectionProps = {
  opportunities: Opportunity[]
  /** The cards then show Luma's standard advice */
  isAiFailed: boolean
  onOpen: (id: OpportunityId) => void
}

export function OpportunitiesSection({ opportunities, isAiFailed, onOpen }: OpportunitiesSectionProps) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="flex items-center gap-2 text-base leading-6 font-semibold text-[#20242d]">
        Peluang Bisnis
        {opportunities.some((item) => item.isAiWritten) && <Pill tone="blue">AI</Pill>}
      </h2>
      {isAiFailed && (
        <p className="-mt-2 text-[13px] leading-5 text-[#8f99a7]">AI belum bisa menulis saran baru, jadi yang tampil saran bawaan Luma.</p>
      )}
      {/* Phones: a row that swipes sideways and snaps per card; from md the three cards sit side by side */}
      <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:scroll-px-7 [scrollbar-width:none] sm:-mx-7 sm:px-7 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
        {opportunities.map((item) => (
          <div
            key={item.id}
            className="flex w-[78%] shrink-0 snap-start flex-col items-start gap-3 rounded-2xl bg-white p-4 sm:w-[46%] sm:p-5 md:w-auto"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#edeffb] text-[#4e5bd6]">
              <DynamicLucideIcon name={item.icon} size={20} />
            </span>
            <p className="text-[15px] leading-[22.5px] font-semibold text-[#20242d]">{item.title}</p>
            <p className="flex-1 text-[13px] leading-[21px] text-[#6a7789]">{item.fact} {item.suggestion}</p>
            <TextLink onClick={() => onOpen(item.id)}>{item.linkLabel}</TextLink>
          </div>
        ))}
      </div>
    </section>
  )
}

type AttentionCardProps = { dashboard: DashboardData; onOpen: (kind: AttentionKind) => void }

export function AttentionCard({ dashboard, onOpen }: AttentionCardProps) {
  const { low_stock: lowStock, dropping_product: dropping } = dashboard
  const items: { kind: AttentionKind; title: string; description: string; linkLabel: string }[] = []
  if (lowStock.count > 0) {
    items.push({ kind: 'inventory', title: 'Stok', description: `${lowStock.count} produk stoknya menipis`, linkLabel: 'Lihat Stok' })
  }
  if (dropping) {
    const drop = formatPercent(Math.abs(dropping.growth_percent ?? 0))
    items.push({ kind: 'sales', title: 'Penjualan', description: `${dropping.name} turun ${drop} dari periode sebelumnya`, linkLabel: 'Lihat Detail' })
  }

  return (
    <DashboardCard title="Perlu Perhatian">
      {items.length === 0 && <p className={NOTE_CLASS}>Aman, tidak ada stok menipis atau produk yang penjualannya turun</p>}
      <ul className="flex flex-col pt-4">
        {items.map((item) => (
          <li key={item.kind} className="flex items-start gap-3 border-b border-[#f5f6f8] py-3.5 last:border-b-0 sm:items-center">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#fef3e2] text-[#e08a00]">
              <TriangleAlert size={18} />
            </span>
            {/* phones: the link sits under the text so the description keeps the full width */}
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="text-sm leading-[21px] font-semibold text-[#20242d]">{item.title}</p>
                <p className="text-[13px] leading-[19.5px] text-[#6a7789]">{item.description}</p>
              </div>
              <span className="shrink-0">
                <TextLink onClick={() => onOpen(item.kind)}>{item.linkLabel}</TextLink>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </DashboardCard>
  )
}

export function RecentActivityCard({ activities, onSeeAll }: { activities: BranchActivity[]; onSeeAll: () => void }) {
  return (
    <DashboardCard title="Aktivitas Terbaru">
      {activities.length === 0 && <p className={NOTE_CLASS}>Belum ada aktivitas</p>}
      <ul className="flex flex-col pt-4">
        {activities.map((activity) => {
          const { icon: Icon, className } = ACTIVITY_STYLES[activity.type]
          return (
            <li key={activity.id} className="flex items-center gap-3 border-b border-[#f5f6f8] py-3 last:border-b-0">
              <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${className}`}>
                <Icon size={16} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="truncate text-[12.5px] leading-[15.6px] font-semibold text-[#20242d]">{activity.title}</p>
                <p className="truncate text-xs leading-[15px] text-[#8f99a7]">{activity.amount === null ? activity.detail : formatRupiahWithPrefix(activity.amount)}</p>
              </div>
              <span className="shrink-0 text-[11px] leading-[16.5px] text-[#8f99a7]">{formatLastUpdated(activity.created_at)}</span>
            </li>
          )
        })}
      </ul>
      <div className="p-2">
        <TextLink onClick={onSeeAll}>Lihat Semua Aktivitas</TextLink>
      </div>
    </DashboardCard>
  )
}
