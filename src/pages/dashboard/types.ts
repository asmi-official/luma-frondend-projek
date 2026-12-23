import type { ChartPoint } from '../../components/global/charts/AreaTrendChart'

export type KpiItem = {
  label: string
  value: string
  /** Change vs the previous period in percent; negative = down */
  changePercent: number
  accentColor: string
}

export type SalesTrend = {
  title: string
  subtitle: string
  legend: string
  points: ChartPoint[]
}

/** A piece of insight text; highlighted pieces are shown in brand blue */
export type InsightSegment = { text: string; highlight?: boolean }

export type Insight = {
  headline: string
  body: InsightSegment[]
}

export type TopProduct = {
  name: string
  soldCount: number
  revenue: number
  changePercent: number
}

export type OpportunityId = 'bundling' | 'growing-product' | 'quiet-hours'

export type Opportunity = {
  id: OpportunityId
  icon: string
  title: string
  description: string
  linkLabel: string
  /** Contents of the side panel opened from the card */
  detail: {
    /** Green pill, e.g. "Estimasi +Rp1,2 Jt/hari" */
    impact: string
    /** Blue pill, e.g. "Mudah <1 hari" */
    effort: string
    sections: { title: string; body: string }[]
    steps: string[]
    /** Page the panel's main button opens; without it the button opens the full analysis */
    actionTo?: string
  }
}

export type AttentionKind = 'inventory' | 'sales' | 'reviews'

export type AttentionItem = {
  kind: AttentionKind
  title: string
  description: string
  linkLabel: string
}

export type ActivityKind = 'transaction' | 'expense' | 'stock' | 'promo'

export type Activity = {
  kind: ActivityKind
  title: string
  description: string
  timeAgo: string
  /** Money in (+) or out (-), when the activity has one */
  amount?: number
}

export type ProductCategory = 'Minuman' | 'Makanan'

/** One row of the "Produk / Layanan Terlaris" list */
export type ProductSales = {
  name: string
  category: ProductCategory
  soldCount: number
  price: number
  revenue: number
  changePercent: number
}

export type AnalysisTrend = { label: string; changePercent: number }

export type Recommendation = { icon: string; title: string; body: string }

export type FullAnalysis = {
  dateLabel: string
  kpis: { label: string; value: string; changePercent: number }[]
  trends: AnalysisTrend[]
  recommendations: Recommendation[]
}

export type LowStockItem = {
  name: string
  category: string
  stock: string
  minimum: string
  status: 'Kritis' | 'Menipis'
}

export type SalesDropDay = { day: string; sold: number; revenue: number; changePercent: number | null }

export type NegativeReview = {
  name: string
  avatarColor: string
  rating: number
  date: string
  text: string
}

export type DashboardData = {
  /** e.g. "7 hari terakhir", for "Berikut perkembangan bisnis Anda dalam …" */
  periodPhrase: string
  /** e.g. "7 Hari", next to "Produk / Layanan Terlaris" */
  periodShort: string
  /** e.g. "vs 7 hari lalu" */
  compareLabel: string
  kpis: KpiItem[]
  salesTrend: SalesTrend
  insight: Insight
  topProducts: TopProduct[]
  peakHours: ChartPoint[]
  opportunities: Opportunity[]
  attention: AttentionItem[]
  activities: Activity[]
}
