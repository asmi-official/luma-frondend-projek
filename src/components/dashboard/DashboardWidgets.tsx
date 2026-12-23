import { TriangleAlert, WandSparkles } from 'lucide-react'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import type { Activity, AttentionItem, AttentionKind, Insight, Opportunity, OpportunityId, TopProduct } from '../../pages/dashboard/types'
import { formatRupiah } from '../../utils/currency'
import TextLink from '../global/TextLink'
import { DashboardCard } from './DashboardCard'
import { ACTIVITY_STYLES } from './dialogs/activityStyles'
import { TrendIndicator } from './TrendIndicator'

export function AiInsightCard({ insight, onOpenAnalysis }: { insight: Insight; onOpenAnalysis: () => void }) {
  return (
    <section className="flex flex-col gap-4 self-start rounded-2xl bg-[#edeffb] p-5">
      <div className="flex items-center gap-2.5">
        <span className="flex size-7 items-center justify-center rounded-lg bg-white text-[#4e5bd6] shadow-[0_1px_1.5px_#0000001a,0_1px_1px_#0000001a]">
          <WandSparkles size={16} />
        </span>
        <h2 className="text-[15px] leading-[22.5px] font-semibold text-[#20242d]">Insight dari Luma</h2>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-[13.5px] leading-[18.5px] font-semibold text-[#20242d]">{insight.headline}</p>
        <p className="text-[13px] leading-[21px] text-[#6a7789]">
          {insight.body.map((segment, i) =>
            segment.highlight ? (
              <span key={i} className="font-semibold text-[#4e5bd6]">
                {segment.text}
              </span>
            ) : (
              <span key={i}>{segment.text}</span>
            ),
          )}
        </p>
      </div>
      <TextLink onClick={onOpenAnalysis}>Lihat Analisis Lengkap</TextLink>
    </section>
  )
}

type TopProductsCardProps = {
  products: TopProduct[]
  periodShort: string
  onSeeAll: () => void
  onSelect: (product: TopProduct, rank: number) => void
}

export function TopProductsCard({ products, periodShort, onSeeAll, onSelect }: TopProductsCardProps) {
  return (
    <DashboardCard title="Produk / Layanan Terlaris" titleSuffix={`(${periodShort})`} action={<TextLink onClick={onSeeAll}>Lihat Semua</TextLink>}>
      <ol className="flex flex-col pt-4">
        {products.map((product, i) => (
          <li key={product.name} className="border-b border-[#f5f6f8] last:border-b-0">
            <button
              type="button"
              onClick={() => onSelect(product, i + 1)}
              className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left hover:bg-[#fafbff]"
            >
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[#f2f3f7] text-[11px] font-semibold text-[#8f99a7]">
              {i + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate text-sm leading-[21px] font-semibold text-[#20242d]">{product.name}</p>
              <p className="text-xs leading-[18px] text-[#8f99a7]">{formatRupiah(product.soldCount)} terjual</p>
            </div>
            <div className="flex shrink-0 flex-col items-end">
              <p className="text-sm leading-[21px] font-semibold text-[#20242d]">Rp{formatRupiah(product.revenue)}</p>
              <TrendIndicator changePercent={product.changePercent} />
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
  onOpen: (id: OpportunityId) => void
}

export function OpportunitiesSection({ opportunities, onOpen }: OpportunitiesSectionProps) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-base leading-6 font-semibold text-[#20242d]">Peluang Bisnis</h2>
      {/* Phones: a row that swipes sideways and snaps per card; from md the three cards sit side by side */}
      <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:scroll-px-7 [scrollbar-width:none] sm:-mx-7 sm:px-7 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
        {opportunities.map((item) => (
          <div
            key={item.title}
            className="flex w-[78%] shrink-0 snap-start flex-col items-start gap-3 rounded-2xl bg-white p-4 sm:w-[46%] sm:p-5 md:w-auto"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#edeffb] text-[#4e5bd6]">
              <DynamicLucideIcon name={item.icon} size={20} />
            </span>
            <p className="text-[15px] leading-[22.5px] font-semibold text-[#20242d]">{item.title}</p>
            <p className="flex-1 text-[13px] leading-[21px] text-[#6a7789]">{item.description}</p>
            <TextLink onClick={() => onOpen(item.id)}>{item.linkLabel}</TextLink>
          </div>
        ))}
      </div>
    </section>
  )
}

export function AttentionCard({ items, onOpen }: { items: AttentionItem[]; onOpen: (kind: AttentionKind) => void }) {
  return (
    <DashboardCard title="Perlu Perhatian">
      <ul className="flex flex-col pt-4">
        {items.map((item) => (
          <li key={item.title} className="flex items-start gap-3 border-b border-[#f5f6f8] py-3.5 last:border-b-0 sm:items-center">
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

export function RecentActivityCard({ activities, onSeeAll }: { activities: Activity[]; onSeeAll: () => void }) {
  return (
    <DashboardCard title="Aktivitas Terbaru">
      <ul className="flex flex-col pt-4">
        {activities.map((activity) => {
          const { icon: Icon, className } = ACTIVITY_STYLES[activity.kind]
          return (
            <li key={activity.title} className="flex items-center gap-3 border-b border-[#f5f6f8] py-3 last:border-b-0">
              <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${className}`}>
                <Icon size={16} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="truncate text-[12.5px] leading-[15.6px] font-semibold text-[#20242d]">{activity.title}</p>
                <p className="truncate text-xs leading-[15px] text-[#8f99a7]">{activity.description}</p>
              </div>
              <span className="shrink-0 text-[11px] leading-[16.5px] text-[#8f99a7]">{activity.timeAgo}</span>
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
