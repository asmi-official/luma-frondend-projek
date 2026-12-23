/** Time ranges a report or dashboard can be looked at by */
export type PeriodKey = 'today' | '7d' | '30d' | '3m' | '6m' | 'year' | 'custom'

export type PeriodSelection = {
  key: PeriodKey
  /** ISO dates (YYYY-MM-DD), only for "custom" */
  from?: string
  to?: string
}

export const PERIOD_OPTIONS: { key: PeriodKey; label: string }[] = [
  { key: 'today', label: 'Hari Ini' },
  { key: '7d', label: '7 Hari Terakhir' },
  { key: '30d', label: '30 Hari Terakhir' },
  { key: '3m', label: '3 Bulan Terakhir' },
  { key: '6m', label: '6 Bulan Terakhir' },
  { key: 'year', label: 'Tahun Ini' },
  { key: 'custom', label: 'Rentang Tanggal' },
]

/** "2026-08-20" -> "20/08/2026" */
export const formatIsoDate = (isoDate: string) => isoDate.split('-').reverse().join('/')

/** "20/08/2026 – 23/08/2026" for a custom range, otherwise the option label, e.g. "7 Hari Terakhir" */
export function getPeriodLabel(period: PeriodSelection) {
  if (period.key === 'custom' && period.from && period.to) {
    return `${formatIsoDate(period.from)} – ${formatIsoDate(period.to)}`
  }
  return PERIOD_OPTIONS.find((option) => option.key === period.key)?.label ?? ''
}

/** Local date as YYYY-MM-DD */
export function toIsoDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/**
 * The last `days` days up to and including today, as the API's start_date / end_date.
 * The API counts both ends, so 90 days is today minus 89 — its maximum range.
 */
export function lastDaysRange(days: number, today = new Date()) {
  const start = new Date(today)
  start.setDate(start.getDate() - (days - 1))
  return { start_date: toIsoDate(start), end_date: toIsoDate(today) }
}
