import { expect, it } from 'vitest'
import type { SalesOrderItem } from '../../api/salesOrder'
import { isWaitingForRefund, readyDate } from './orderStatus'

const items = (...days: (number | null)[]) => days.map((lead_time_days, id) => ({ id: String(id), lead_time_days }) as SalesOrderItem)

it('is ready with its slowest product, and unknown until paid or when a product has no lead time', () => {
  const paid_at = '2026-12-28T10:00:00.000Z'
  expect(readyDate({ paid_at, items: items(3, 14) })?.toISOString()).toBe('2027-01-11T10:00:00.000Z')
  expect(readyDate({ paid_at: null, items: items(3) })).toBeNull()
  expect(readyDate({ paid_at, items: items(3, null) })).toBeNull()
})

const ordered = [{ id: 'rose', quantity: 60 }, { id: 'oud', quantity: 10 }]
const back = (status: 'proposed' | 'open' | 'done', rose: number, oud: number) => ({ status, items: [{ sales_order_item_id: 'rose', quantity: rose }, { sales_order_item_id: 'oud', quantity: oud }] })

it('waits for the money only when official returns cover the whole order', () => {
  expect(isWaitingForRefund({ status: 'paid', items: ordered, returns: [back('done', 20, 10), back('open', 40, 0)] })).toBe(true)
  expect(isWaitingForRefund({ status: 'paid', items: ordered, returns: [back('open', 59, 10)] })).toBe(false)
  expect(isWaitingForRefund({ status: 'paid', items: ordered, returns: [back('proposed', 60, 10)] })).toBe(false)
  expect(isWaitingForRefund({ status: 'paid', items: ordered, returns: [] })).toBe(false)
})

it('does not count damaged goods, which were delivered', () => {
  expect(isWaitingForRefund({ status: 'paid', items: ordered, returns: [{ ...back('done', 60, 10), kind: 'damaged' }] })).toBe(false)
})
