import { describe, expect, it } from 'vitest'
import { describeDifference, formatShiftTime } from './format'

describe('describeDifference', () => {
  it('says whether money is missing, left over, or right', () => {
    expect(describeDifference(null)).toEqual({ label: 'Masih buka', tone: 'purple' })
    expect(describeDifference(0)).toEqual({ label: 'Pas', tone: 'green' })
    expect(describeDifference(-5000)).toEqual({ label: 'Kurang Rp 5.000', tone: 'red' })
    expect(describeDifference(2000)).toEqual({ label: 'Lebih Rp 2.000', tone: 'amber' })
  })
})

describe('formatShiftTime', () => {
  const now = new Date(2026, 11, 24, 20, 0)

  it('adds the day only when the kasir was opened on another day', () => {
    expect(formatShiftTime(new Date(2026, 11, 24, 8, 5).toISOString(), now)).toBe('08.05')
    expect(formatShiftTime(new Date(2026, 11, 23, 8, 5).toISOString(), now)).toBe('23 Des, 08.05')
  })
})
