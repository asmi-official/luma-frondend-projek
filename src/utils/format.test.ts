import { describe, expect, it } from 'vitest'
import { countItems, summarizeLines } from '../pages/riwayat-transaksi/types'
import { formatCompactRupiah, formatRupiah, formatRupiahWithPrefix, parseRupiah } from './currency'
import { getPeriodLabel, lastDaysRange } from './period'

describe('rupiah', () => {
  it('formats and reads back the same amount', () => {
    expect(formatRupiahWithPrefix(1250000)).toBe('Rp 1.250.000')
    expect(parseRupiah('Rp 1.250.000')).toBe(1250000)
    expect(formatRupiah('10000')).toBe('10.000')
  })

  it('shows zero with a prefix but leaves an empty input empty', () => {
    expect(formatRupiahWithPrefix(0)).toBe('Rp 0')
    expect(formatRupiah('')).toBe('')
  })

  it('shortens amounts for chart axes', () => {
    expect(formatCompactRupiah(12_000_000)).toBe('Rp12jt')
    expect(formatCompactRupiah(2_500_000)).toBe('Rp2,5jt')
    expect(formatCompactRupiah(750_000)).toBe('Rp750rb')
  })
})

describe('period', () => {
  it('counts both ends of the range, across a year change', () => {
    expect(lastDaysRange(7, new Date(2026, 0, 3))).toEqual({ start_date: '2025-12-28', end_date: '2026-01-03' })
    expect(lastDaysRange(1, new Date(2026, 11, 23))).toEqual({ start_date: '2026-12-23', end_date: '2026-12-23' })
  })

  it('labels a custom range by its dates', () => {
    expect(getPeriodLabel({ key: 'custom', from: '2026-08-20', to: '2026-08-23' })).toBe('20/08/2026 – 23/08/2026')
    expect(getPeriodLabel({ key: '7d' })).toBe('7 Hari Terakhir')
  })
})

describe('transaction lines', () => {
  const lines = [
    { name: 'Americano', quantity: 2, unitPrice: 20000 },
    { name: 'Croissant', quantity: 1, unitPrice: 15000 },
  ]

  it('summarizes and counts items', () => {
    expect(summarizeLines(lines)).toBe('Americano ×2, Croissant ×1')
    expect(countItems(lines)).toBe(3)
  })
})
