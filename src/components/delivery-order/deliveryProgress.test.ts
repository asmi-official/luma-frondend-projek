import { expect, it } from 'vitest'
import type { DeliveryOrder } from '../../api/deliveryOrder'
import { deliveryProgress, describeDeliveryItems } from './deliveryProgress'

const items = [
  { id: 'rose', product_name: 'Rose', unit: 'botol', quantity: 500 },
  { id: 'oud', product_name: 'Oud', unit: 'botol', quantity: 300 },
]
const delivery = (status: DeliveryOrder['status'], rose: number, return_order_id: string | null = null) => ({ status, return_order_id, items: [{ sales_order_item_id: 'rose', quantity: rose }] })

it('counts what is on the way and received, not what was cancelled or replaced', () => {
  const progress = deliveryProgress(items, [delivery('shipping', 100), delivery('received', 200), delivery('cancelled', 50), delivery('received', 20, 'return')])
  expect(progress.map(({ shipped, rest }) => [shipped, rest])).toEqual([[300, 200], [0, 300]])
})

it('names only the products that are in the delivery', () => {
  expect(describeDeliveryItems(delivery('shipping', 1000), items)).toBe('Rose 1.000 botol')
})
