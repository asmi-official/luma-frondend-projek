import type { DashboardData } from '../../api/dashboard'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'

const KPIS = [
  { key: 'sales', label: 'Penjualan', trendLabel: 'Tren Penjualan', accentColor: '#8792ff', format: formatRupiahWithPrefix },
  { key: 'profit', label: 'Estimasi Laba', trendLabel: 'Tren Laba', accentColor: '#87ffe3', format: formatRupiahWithPrefix },
  { key: 'transactions', label: 'Transaksi', trendLabel: 'Tren Transaksi', accentColor: '#f587ff', format: formatNumber },
  { key: 'average_transaction', label: 'Rata-rata Transaksi', trendLabel: 'Rata-rata Transaksi', accentColor: '#ffd187', format: formatRupiahWithPrefix },
] as const

/** The four headline figures, for the summary cards and the full analysis */
export const toKpis = (totals: DashboardData['totals']) =>
  KPIS.map(({ key, format, ...kpi }) => ({ ...kpi, value: format(totals[key].value), changePercent: totals[key].growth_percent }))
