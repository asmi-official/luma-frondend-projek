import { expect, it } from 'vitest'
import type { DeliveryOrder } from '../../api/deliveryOrder'
import type { ReturnOrder } from '../../api/returnOrder'
import { describeResolution, returnStatusOf, returnValue } from './returnStatus'

const delivery = (status: DeliveryOrder['status']) => ({ status }) as DeliveryOrder
const items = [
  { quantity: 10, sales_order_item: { price: '42000.00' } },
  { quantity: 3, sales_order_item: { price: '25000.00' } },
] as ReturnOrder['items']

it('says what an open return waits for', () => {
  expect(returnStatusOf({ status: 'open', resolution: 'refund', replacements: [] }).label).toBe('Belum Dibayar')
  expect(returnStatusOf({ status: 'open', resolution: 'replacement', replacements: [delivery('shipping'), delivery('cancelled')] }).label).toBe('Pengganti Dikirim')
})

it('needs a new delivery after the only one was called off', () => {
  expect(returnStatusOf({ status: 'open', resolution: 'replacement', replacements: [delivery('cancelled')] }).label).toBe('Belum Diganti')
})

it('shows what was paid back, and before that what the goods cost', () => {
  expect(returnValue({ items })).toBe(495_000)
  expect(describeResolution({ items, resolution: 'refund', refund_amount: null })).toContain('495.000')
  expect(describeResolution({ items, resolution: 'refund', refund_amount: '400000.00' })).toContain('400.000')
})
