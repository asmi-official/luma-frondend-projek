const rupiahFormatter = new Intl.NumberFormat('id-ID')

/** Formats a number as Indonesian thousand-separated digits, e.g. 10000 -> "10.000" */
export function formatRupiah(value: number | string) {
  const numericValue = typeof value === 'string' ? parseRupiah(value) : value
  return numericValue ? rupiahFormatter.format(numericValue) : ''
}

/** Like formatRupiah, for counts: 0 stays "0" */
export const formatNumber = (value: number) => rupiahFormatter.format(value)

/** Formats a number with a "Rp" prefix, e.g. 10000 -> "Rp 10.000" */
export function formatRupiahWithPrefix(value: number | string) {
  const formatted = formatRupiah(value)
  return formatted ? `Rp ${formatted}` : 'Rp 0'
}

/** Extracts the numeric value from a formatted rupiah string, e.g. "Rp 10.000" -> 10000 */
export function parseRupiah(text: string) {
  const digitsOnly = text.replace(/\D/g, '')
  return digitsOnly ? Number(digitsOnly) : 0
}

/** Short rupiah for chart axes: 12000000 -> "Rp12jt", 2500000 -> "Rp2,5jt", 750000 -> "Rp750rb" */
export function formatCompactRupiah(value: number, prefix = 'Rp') {
  const format = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 1 })
  if (value >= 1_000_000_000) return `${prefix}${format(value / 1_000_000_000)}M`
  if (value >= 1_000_000) return `${prefix}${format(value / 1_000_000)}jt`
  if (value >= 1_000) return `${prefix}${format(value / 1_000)}rb`
  return `${prefix}${value}`
}

/** For calculated money: whole rupiah, and decimals only for a small price such as Rp 0,12 per gram */
export const formatMoney = (value: number) => `Rp ${value.toLocaleString('id-ID', { maximumFractionDigits: Math.abs(value) < 100 ? 2 : 0 })}`
