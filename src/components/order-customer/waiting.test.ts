import { describe, expect, it } from 'vitest'
import { minutesSince, waitingLabel } from './waiting'

describe('waiting time of an order', () => {
  it('counts whole minutes, never below zero when the clocks differ', () => {
    const now = Date.parse('2026-12-24T10:15:59Z')
    expect(minutesSince('2026-12-24T10:00:00Z', now)).toBe(15)
    expect(minutesSince('2026-12-24T10:16:30Z', now)).toBe(0)
  })

  it('reads as minutes, hours, then days', () => {
    expect([0, 8, 60, 125, 60 * 24 * 3].map(waitingLabel)).toEqual(['Baru saja', '8 menit', '1 jam', '2 jam 5 menit', '3 hari'])
  })
})
