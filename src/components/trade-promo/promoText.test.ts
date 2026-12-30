import { describe, expect, it } from 'vitest'
import { formatPeriod, promoPills } from './promoText'

describe('formatPeriod', () => {
  it('writes what both dates share once', () => {
    expect(formatPeriod('2027-01-01', '2027-01-31')).toBe('1 sampai 31 Jan 2027')
    expect(formatPeriod('2027-01-01', '2027-02-17')).toBe('1 Jan sampai 17 Feb 2027')
    expect(formatPeriod('2026-12-30', '2027-01-05')).toBe('30 Des 2026 sampai 5 Jan 2027')
    expect(formatPeriod('2027-01-01', '2027-01-01')).toBe('1 Jan 2027')
  })
})

describe('promoPills', () => {
  const promo = { status: 'active', funded_by: 'supplier', period: 'running', starts_on: '2027-01-01' } as const

  it('calls only what a supplier agreed to official', () => {
    expect(promoPills(promo)).toEqual([{ label: 'Resmi', tone: 'green' }])
    expect(promoPills({ ...promo, funded_by: 'self' })[0].label).toBe('Aktif')
  })

  it('says when an agreed promo cannot be used today', () => {
    expect(promoPills({ ...promo, period: 'upcoming' })[1].label).toBe('Mulai 1 Jan 2027')
    expect(promoPills({ ...promo, period: 'ended' })[1].label).toBe('Masa promo selesai')
  })
})
