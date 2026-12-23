/** "0,15" / "1.500": up to 6 decimals, as the API stores them */
export const formatQuantity = (value: number) => value.toLocaleString('id-ID', { maximumFractionDigits: 6 })

/**
 * Reads a typed quantity. A comma is always the decimal sign. A dot is a thousands separator only where it
 * can be one ("1.500" = 1500), so "0.15" and "2.5" also read the way they were meant. NaN when it is not a number.
 */
export function parseQuantity(text: string) {
  const value = text.trim()
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(value)) return Number(value.replaceAll('.', '').replace(',', '.'))
  if (!/^\d+([.,]\d+)?$/.test(value)) return Number.NaN
  return Number(value.replace(',', '.'))
}

/** A quantity from the API as input text */
export const toQuantityText = (value: number) => String(value).replace('.', ',')
