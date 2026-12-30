import { useState } from 'react'
import { useInsight, type DashboardData, type DashboardScope, type OpportunityId, type ProductSales } from '../../api/dashboard'
import AccentSummaryCard from '../global/AccentSummaryCard'
import { PeakHoursCard, SalesTrendCard } from './DashboardCharts'
import { compareLabel, periodShort } from './dashboardText'
import { AiInsightCard, AttentionCard, OpportunitiesSection, RecentActivityCard, TopProductsCard } from './DashboardWidgets'
import { ActivitiesModal } from './dialogs/ActivitiesModal'
import { AnalysisModal } from './dialogs/AnalysisModal'
import { AttentionModal, type AttentionKind } from './dialogs/AttentionModals'
import { OpportunityDrawer } from './dialogs/OpportunityDrawer'
import { ProductDetailModal } from './dialogs/ProductDetailModal'
import { TopProductsModal } from './dialogs/TopProductsModal'
import { toKpis } from './kpis'
import { findOpportunities } from './opportunities'
import { OutsideSales } from './OutsideSales'
import { TrendIndicator } from './TrendIndicator'

const TOP_PRODUCTS = 3
const RECENT_ACTIVITIES = 3

/** The popup or side panel currently open on the dashboard */
type DashboardDialog =
  | { type: 'topProducts' }
  | { type: 'product'; product: ProductSales }
  | { type: 'activities' }
  | { type: 'analysis' }
  | { type: 'opportunity'; id: OpportunityId }
  | { type: 'attention'; kind: AttentionKind }

/** The cards under the greeting, with the popups they open */
export function DashboardContent({ dashboard, scope }: { dashboard: DashboardData; scope: DashboardScope }) {
  const { period, branchId } = scope
  const [dialog, setDialog] = useState<DashboardDialog | null>(null)
  const closeDialog = () => setDialog(null)
  const insight = useInsight(scope, true)
  const opportunities = findOpportunities(dashboard, insight.insight?.status === 'done' ? insight.insight.opportunities : undefined)
  const openProduct = (product: ProductSales) => setDialog({ type: 'product', product })

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {toKpis(dashboard.totals).map((kpi) => (
          <AccentSummaryCard
            key={kpi.label}
            label={kpi.label}
            value={kpi.value}
            accentColor={kpi.accentColor}
            description={
              kpi.changePercent === null ? (
                'Belum ada pembanding'
              ) : (
                <span className="flex flex-wrap items-center gap-x-1.5">
                  <TrendIndicator changePercent={kpi.changePercent} />
                  {compareLabel(period)}
                </span>
              )
            }
          />
        ))}
      </div>
      <OutsideSales dashboard={dashboard} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <SalesTrendCard dashboard={dashboard} period={period} />
        <AiInsightCard query={insight} onOpenAnalysis={() => setDialog({ type: 'analysis' })} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <TopProductsCard
          products={dashboard.top_products.slice(0, TOP_PRODUCTS)}
          periodShort={periodShort(period)}
          onSeeAll={() => setDialog({ type: 'topProducts' })}
          onSelect={openProduct}
        />
        <PeakHoursCard dashboard={dashboard} period={period} />
      </div>

      {opportunities.length > 0 && (
        <OpportunitiesSection
          opportunities={opportunities}
          isAiFailed={insight.insight?.status === 'failed'}
          onOpen={(id) => setDialog({ type: 'opportunity', id })}
        />
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <AttentionCard dashboard={dashboard} onOpen={(kind) => setDialog({ type: 'attention', kind })} />
        <RecentActivityCard activities={dashboard.activities.slice(0, RECENT_ACTIVITIES)} onSeeAll={() => setDialog({ type: 'activities' })} />
      </div>

      {dialog?.type === 'topProducts' && <TopProductsModal onClose={closeDialog} scope={scope} onSelect={openProduct} />}
      {dialog?.type === 'product' && <ProductDetailModal product={dialog.product} scope={scope} onClose={closeDialog} />}
      {dialog?.type === 'activities' && <ActivitiesModal onClose={closeDialog} branchId={branchId} />}
      <AnalysisModal open={dialog?.type === 'analysis'} onClose={closeDialog} dashboard={dashboard} period={period} query={insight} />
      <OpportunityDrawer
        opportunity={opportunities.find(({ id }) => dialog?.type === 'opportunity' && dialog.id === id) ?? null}
        onClose={closeDialog}
        period={period}
      />
      <AttentionModal
        kind={dialog?.type === 'attention' ? dialog.kind : null}
        onClose={closeDialog}
        lowStock={dashboard.low_stock}
        droppingProduct={dashboard.dropping_product}
        scope={scope}
      />
    </>
  )
}
