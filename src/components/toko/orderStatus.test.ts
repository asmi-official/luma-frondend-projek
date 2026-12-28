import { expect, it } from 'vitest'
import type { SalesOrderItem } from '../../api/salesOrder'
import { readyDate } from './orderStatus'

const items = (...days: (number | null)[]) => days.map((lead_time_days, id) => ({ id: String(id), lead_time_days }) as SalesOrderItem)

it('is ready with its slowest product, and unknown until accepted or when a product has no lead time', () => {
  const confirmed_at = '2026-12-28T10:00:00.000Z'
  expect(readyDate({ confirmed_at, items: items(3, 14) })?.toISOString()).toBe('2027-01-11T10:00:00.000Z')
  expect(readyDate({ confirmed_at: null, items: items(3) })).toBeNull()
  expect(readyDate({ confirmed_at, items: items(3, null) })).toBeNull()
})
