import type { SalesPoint, SeriesUnit } from '../../api/dashboard'
import type { ChartPoint } from '../global/charts/AreaTrendChart'
import { formatIsoDate, type PeriodSelection } from '../../utils/period'

const PERIOD_TEXTS: Record<Exclude<PeriodSelection['key'], 'custom'>, { phrase: string; short: string; compare: string }> = {
  today: { phrase: 'hari ini', short: 'Hari Ini', compare: 'vs kemarin' },
  '7d': { phrase: '7 hari terakhir', short: '7 Hari', compare: 'vs 7 hari lalu' },
  '30d': { phrase: '30 hari terakhir', short: '30 Hari', compare: 'vs 30 hari lalu' },
  '3m': { phrase: '3 bulan terakhir', short: '3 Bulan', compare: 'vs 3 bulan lalu' },
  '6m': { phrase: '6 bulan terakhir', short: '6 Bulan', compare: 'vs 6 bulan lalu' },
  year: { phrase: 'tahun ini', short: 'Tahun Ini', compare: 'vs tahun lalu' },
}

/** "7 hari terakhir" or "20/08/2026 – 23/08/2026", in the middle of a sentence */
export const periodPhrase = (period: PeriodSelection) =>
  period.key === 'custom' ? `${formatIsoDate(period.from ?? '')} – ${formatIsoDate(period.to ?? '')}` : PERIOD_TEXTS[period.key].phrase

export const periodShort = (period: PeriodSelection) => (period.key === 'custom' ? 'Rentang' : PERIOD_TEXTS[period.key].short)

export const compareLabel = (period: PeriodSelection) =>
  period.key === 'custom' ? 'vs periode sebelumnya' : PERIOD_TEXTS[period.key].compare

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** 9.25 -> "9,3%" */
export const formatPercent = (percent: number) => `${percent.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`

/** 8 -> "08.00" */
export const formatHour = (hour: number) => `${String(hour).padStart(2, '0')}.00`

const formatDate = (isoDate: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString('id-ID', options)

const UNIT_TEXTS: Record<SeriesUnit, string> = { hour: 'per jam', day: 'per hari', week: 'per minggu', month: 'per bulan' }
export const unitText = (unit: SeriesUnit) => UNIT_TEXTS[unit]

/** Points of the sales line; the days of one week are shown by name */
export function toChartPoints(series: SalesPoint[], unit: SeriesUnit): ChartPoint[] {
  const dateOptions: Intl.DateTimeFormatOptions =
    unit === 'month' ? { month: 'short' } : series.length <= 7 ? { weekday: 'short' } : { day: 'numeric', month: 'short' }
  return series.map((point) => ({
    label: point.date ? formatDate(point.date, dateOptions) : formatHour(point.hour ?? 0),
    value: point.revenue,
  }))
}

/** "Sen, 21 Des" or "08.00", for a table row */
export const pointTitle = (point: SalesPoint) =>
  point.date ? formatDate(point.date, { weekday: 'short', day: 'numeric', month: 'short' }) : formatHour(point.hour ?? 0)
