import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import type { SortOrder } from '../lib/queryFilter'
import type { PeriodSelection } from '../utils/period'
import type { BranchActivity, BranchSummary } from './cabang'

const DASHBOARD_QUERY_KEY = ['dashboard']
const INSIGHT_POLL_MS = 3_000

/** What every dashboard request is about; without a branch it covers all branches the user may manage */
export type DashboardScope = { period: PeriodSelection; branchId: string | null }

export const scopeParams = ({ period, branchId }: DashboardScope) => ({
  period: period.key,
  start_date: period.from,
  end_date: period.to,
  company_id: branchId ?? undefined,
})

/** `growth_percent` is null when the period before had nothing to compare with */
export type Figure = { value: number; growth_percent: number | null }

/** An hour of the day (0-23), or the first date of a day, week or month */
export type SalesPoint = { hour?: number; date?: string; revenue: number; count: number }
export type HourPoint = SalesPoint & { hour: number }
export type SeriesUnit = 'hour' | 'day' | 'week' | 'month'

export type ProductSales = {
  id: string
  name: string
  category: string
  sell_price: number
  sold: number
  previous_sold: number
  /** Before tax */
  revenue: number
  previous_revenue: number
  /** Place by revenue, whatever the search or sort */
  rank: number
  growth_percent: number | null
}

export type ProductPair = {
  product: string
  other_product: string
  /** Transactions with both, and with `product` */
  together: number
  product_transactions: number
  normal_price: number
}

export type QuietHours = { from: number; to: number; count: number; peak_hour: number; peak_count: number; below_peak_percent: number }

export type DashboardData = {
  period: { from: string; to: string; unit: SeriesUnit }
  totals: { sales: Figure; profit: Figure; transactions: Figure; average_transaction: Figure }
  /** Goods that left before they were paid, as it stands now; not in the sales yet */
  unpaid_goods: { amount: number; orders: number }
  /** Deposits kept in this period; not a sale */
  forfeited_deposits: number
  series: SalesPoint[]
  hours: HourPoint[]
  top_products: ProductSales[]
  growing_product: ProductSales | null
  dropping_product: ProductSales | null
  product_pair: ProductPair | null
  quiet_hours: QuietHours | null
  low_stock: BranchSummary['low_stock']
  activities: BranchActivity[]
}

export type InsightTopic = 'penjualan' | 'jam' | 'produk' | 'bundling' | 'promo' | 'stok'

export type OpportunityId = 'bundling' | 'growing_product' | 'quiet_hours'

/** The AI's advice for one "Peluang Bisnis" card; `subject` names the products or hours it was written about */
export type OpportunityAdvice = { id: OpportunityId; subject: string; suggestion: string; reason: string; steps: string[] }

/** Written by the AI from the dashboard's figures; key parts of `summary` are between ** */
export type Insight =
  | { status: 'empty' }
  | { status: 'processing' }
  | { status: 'failed'; message: string; code?: string }
  | {
      status: 'done'
      generated_at: string
      headline: string
      summary: string
      recommendations: { topic: InsightTopic; title: string; body: string }[]
      opportunities: OpportunityAdvice[]
    }

type ListMeta = { page: number; limit: number; total: number; total_pages: number }

/** `isReady`: false while the branch is not known yet */
export function useDashboard(scope: DashboardScope, isReady: boolean) {
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'figures', scope],
    queryFn: async () => (await api.get<{ data: DashboardData }>('/dashboard', { params: scopeParams(scope) })).data.data,
    enabled: isReady,
  })
}

const insightKey = (scope: DashboardScope) => [...DASHBOARD_QUERY_KEY, 'insight', scope]

async function getInsight(scope: DashboardScope, retry?: boolean) {
  const { data } = await api.get<{ data: Insight }>('/dashboard/insight', { params: { ...scopeParams(scope), retry } })
  return data.data
}

/** The AI may need minutes, so the server answers "processing" and this asks again until the text is there */
export function useInsight(scope: DashboardScope, isReady: boolean) {
  const queryClient = useQueryClient()
  const { data, error } = useQuery({
    queryKey: insightKey(scope),
    queryFn: () => getInsight(scope),
    enabled: isReady,
    refetchInterval: (query) => (query.state.data?.status === 'processing' ? INSIGHT_POLL_MS : false),
  })
  const retry = useMutation({
    mutationFn: () => getInsight(scope, true),
    onSuccess: (insight) => queryClient.setQueryData(insightKey(scope), insight),
  })
  return { insight: data, error, retry: () => retry.mutate(), isRetrying: retry.isPending }
}

export type ProductSort = 'rank' | 'sold' | 'revenue' | 'growth'

export type ProductRankingQuery = DashboardScope & {
  search?: string
  category?: string
  sort: ProductSort
  order: SortOrder
  page: number
  limit: number
}

export const productRankingOptions = (query: ProductRankingQuery) =>
  queryOptions({
    queryKey: [...DASHBOARD_QUERY_KEY, 'products', query],
    queryFn: async () => {
      const { period, branchId, ...params } = query
      const { data } = await api.get<{ data: ProductSales[]; categories: string[]; meta: ListMeta }>('/dashboard/products', {
        params: { ...scopeParams({ period, branchId }), ...params },
      })
      return data
    },
  })

export type ProductSalesDetail = ProductSales & { series: SalesPoint[]; hours: HourPoint[] }

export function useDashboardProduct(id: string, scope: DashboardScope) {
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'product', id, scope],
    queryFn: async () => (await api.get<{ data: ProductSalesDetail }>(`/dashboard/products/${id}`, { params: scopeParams(scope) })).data.data,
  })
}

export type ActivitiesQuery = { branchId: string | null; search?: string; type?: BranchActivity['type']; page: number; limit: number }

export const activitiesOptions = (query: ActivitiesQuery) =>
  queryOptions({
    queryKey: [...DASHBOARD_QUERY_KEY, 'activities', query],
    queryFn: async () => {
      const { branchId, ...params } = query
      const { data } = await api.get<{ data: BranchActivity[]; meta: ListMeta }>('/dashboard/activities', {
        params: { company_id: branchId ?? undefined, ...params },
      })
      return data
    },
  })
