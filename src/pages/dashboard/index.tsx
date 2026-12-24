import { useState } from 'react'
import { useProfile } from '../../api/auth'
import { PeakHoursCard, SalesTrendCard } from '../../components/dashboard/DashboardCharts'
import {
  AiInsightCard,
  AttentionCard,
  OpportunitiesSection,
  RecentActivityCard,
  TopProductsCard,
} from '../../components/dashboard/DashboardWidgets'
import { TrendIndicator } from '../../components/dashboard/TrendIndicator'
import { ActivitiesModal } from '../../components/dashboard/dialogs/ActivitiesModal'
import { AnalysisModal } from '../../components/dashboard/dialogs/AnalysisModal'
import { AttentionModal } from '../../components/dashboard/dialogs/AttentionModals'
import { OpportunityDrawer } from '../../components/dashboard/dialogs/OpportunityDrawer'
import { ProductDetailModal } from '../../components/dashboard/dialogs/ProductDetailModal'
import { TopProductsModal, type RankedProduct } from '../../components/dashboard/dialogs/TopProductsModal'
import AccentSummaryCard from '../../components/global/AccentSummaryCard'
import DashboardLayout from '../../components/global/DashboardLayout'
import PeriodDropdown from '../../components/global/PeriodDropdown'
import type { PeriodSelection } from '../../utils/period'
import { getDummyDashboard } from './dummy'
import { DUMMY_PRODUCT_SALES } from './dummyDetails'
import type { AttentionKind, OpportunityId, TopProduct } from './types'

/** The popup or side panel currently open on the dashboard */
type DashboardDialog =
  | { type: 'topProducts' }
  | { type: 'product'; product: RankedProduct }
  | { type: 'activities' }
  | { type: 'analysis' }
  | { type: 'opportunity'; id: OpportunityId }
  | { type: 'attention'; kind: AttentionKind }

/** The full sales row of a product from the dashboard's top-3 list */
function toRankedProduct(product: TopProduct, rank: number): RankedProduct {
  const found = DUMMY_PRODUCT_SALES.find((item) => item.name === product.name)
  return found
    ? { ...found, rank }
    : {
        name: product.name,
        category: 'Minuman',
        soldCount: product.soldCount,
        price: Math.round(product.revenue / Math.max(1, product.soldCount)),
        revenue: product.revenue,
        changePercent: product.changePercent,
        rank,
      }
}

function greeting(hour: number) {
  if (hour < 11) return 'Selamat pagi'
  if (hour < 15) return 'Selamat siang'
  if (hour < 18) return 'Selamat sore'
  return 'Selamat malam'
}

export default function Dashboard() {
  const [period, setPeriod] = useState<PeriodSelection>({ key: '7d' })
  const [dialog, setDialog] = useState<DashboardDialog | null>(null)
  const closeDialog = () => setDialog(null)
  const { data: profile } = useProfile()
  const firstName = profile?.data.full_name?.split(' ')[0] ?? ''

  // Dummy data from the Figma design until the backend has transaction / analytics APIs
  const dashboard = getDummyDashboard(period)

  return (
    <DashboardLayout pageTitle="Dashboard">
      <div className="flex w-full flex-col gap-4 px-4 pt-4 pb-8 sm:gap-6 sm:px-7 sm:pt-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h1 className="text-xl leading-[1.5] font-bold text-[#20242d] sm:text-[22px]">
              {greeting(new Date().getHours())}
              {firstName && `, ${firstName}`} 👋
            </h1>
            <p className="text-sm leading-[1.5] text-[#8f99a7]">
              Berikut perkembangan bisnis Anda dalam {dashboard.periodPhrase}
            </p>
          </div>
          <div className="self-start sm:self-auto">
            <PeriodDropdown value={period} onChange={setPeriod} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {dashboard.kpis.map((kpi) => (
            <AccentSummaryCard
              key={kpi.label}
              label={kpi.label}
              value={kpi.value}
              accentColor={kpi.accentColor}
              description={
                <span className="flex flex-wrap items-center gap-x-1.5">
                  <TrendIndicator changePercent={kpi.changePercent} />
                  {dashboard.compareLabel}
                </span>
              }
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <SalesTrendCard trend={dashboard.salesTrend} />
          <AiInsightCard insight={dashboard.insight} onOpenAnalysis={() => setDialog({ type: 'analysis' })} />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <TopProductsCard
            products={dashboard.topProducts}
            periodShort={dashboard.periodShort}
            onSeeAll={() => setDialog({ type: 'topProducts' })}
            onSelect={(product, rank) => setDialog({ type: 'product', product: toRankedProduct(product, rank) })}
          />
          <PeakHoursCard hours={dashboard.peakHours} />
        </div>

        <OpportunitiesSection opportunities={dashboard.opportunities} onOpen={(id) => setDialog({ type: 'opportunity', id })} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <AttentionCard items={dashboard.attention} onOpen={(kind) => setDialog({ type: 'attention', kind })} />
          <RecentActivityCard activities={dashboard.activities} onSeeAll={() => setDialog({ type: 'activities' })} />
        </div>
      </div>

      <TopProductsModal
        open={dialog?.type === 'topProducts'}
        onClose={closeDialog}
        periodLabel={dashboard.periodPhrase.charAt(0).toUpperCase() + dashboard.periodPhrase.slice(1)}
        onSelect={(product) => setDialog({ type: 'product', product })}
      />
      <ProductDetailModal product={dialog?.type === 'product' ? dialog.product : null} onClose={closeDialog} />
      <ActivitiesModal open={dialog?.type === 'activities'} onClose={closeDialog} />
      <AnalysisModal open={dialog?.type === 'analysis'} onClose={closeDialog} insight={dashboard.insight} />
      <OpportunityDrawer
        opportunity={dialog?.type === 'opportunity' ? (dashboard.opportunities.find((item) => item.id === dialog.id) ?? null) : null}
        onClose={closeDialog}
        onOpenAnalysis={() => setDialog({ type: 'analysis' })}
      />
      <AttentionModal kind={dialog?.type === 'attention' ? dialog.kind : null} onClose={closeDialog} />
    </DashboardLayout>
  )
}
