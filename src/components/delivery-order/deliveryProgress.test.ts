import { expect, it } from 'vitest'
import type { DeliveryOrder } from '../../api/deliveryOrder'
import { deliveryProgress, deliveryStatusOf, describeDeliveryItems, isShortOfStock, missingStock, sharedShortage, stockReturned, stockTaken } from './deliveryProgress'

const items = [
  { id: 'rose', product_name: 'Rose', unit: 'botol', quantity: 500 },
  { id: 'oud', product_name: 'Oud', unit: 'botol', quantity: 300 },
]
const delivery = (status: DeliveryOrder['status'], rose: number, return_order_id: string | null = null, stock_before: number | null = null, received_quantity: number | null = null) => ({ status, return_order_id, items: [{ sales_order_item_id: 'rose', quantity: rose, stock_before, made_to_order: stock_before === null, received_quantity, returned_quantity: null }] })

it('counts what is on the way and received, not what was cancelled or replaced', () => {
  const progress = deliveryProgress({ items, returns: [], deliveries: [delivery('shipping', 100), delivery('received', 200), delivery('cancelled', 50), delivery('received', 20, 'return')] })
  expect(progress.map(({ shipped, rest }) => [shipped, rest])).toEqual([[300, 200], [0, 300]])
})

it('leaves out what goes back as money, unless that return was called off', () => {
  const back = (kind: 'unfulfilled' | 'damaged', status: 'proposed' | 'cancelled') => ({ kind, status, items: [{ sales_order_item_id: 'rose', quantity: 150 }] })
  const [rose] = deliveryProgress({ items, deliveries: [delivery('shipping', 100)], returns: [back('unfulfilled', 'proposed'), back('unfulfilled', 'cancelled'), back('damaged', 'proposed')] })
  expect([rose.returned, rose.rest]).toEqual([150, 250])
})

it('counts only what arrived once a delivery is finished, and says so', () => {
  const short = delivery('received', 200, null, null, 190)
  expect(deliveryProgress({ items, returns: [], deliveries: [short] })[0]).toMatchObject({ shipped: 190, rest: 310 })
  expect([describeDeliveryItems(short, items), deliveryStatusOf(short).label, deliveryStatusOf(delivery('received', 200)).label]).toEqual(['Rose diterima 190 botol dari 200 botol', 'Diterima Kurang', 'Selesai'])
})

it('names only the products that are in the delivery', () => {
  expect(describeDeliveryItems(delivery('shipping', 1000), items)).toBe('Rose 1.000 botol')
})

it('shows the stock a delivery took and what comes back, only for products with a stock of their own', () => {
  const stocked = items.map((item) => ({ ...item, stock: 20, made_to_order: false }))
  expect(stockTaken(delivery('shipping', 100, null, 150), items)).toEqual([{ name: 'Rose', from: 150, to: 50 }])
  expect(stockReturned(delivery('shipping', 100, null, 150), stocked, { rose: 60 })).toEqual([{ name: 'Rose', from: 20, to: 80 }])
  expect([stockTaken(delivery('shipping', 100), items), stockReturned(delivery('shipping', 100), stocked, { rose: 100 })]).toEqual([[], []])
})

it('counts what is short, but not for a deleted product', () => {
  expect([missingStock({ stock: 320 }, 500), missingStock({ stock: 500 }, 500), missingStock({ stock: null }, 500)]).toEqual([180, 0, 0])
})

it('counts the shortage over all paid orders, and only what is not being produced yet has to be produced', () => {
  expect(sharedShortage({ stock: 80, outstanding: 110, in_production: 20 })).toEqual({ short: 30, toProduce: 10 })
  expect(sharedShortage({ stock: 80, outstanding: 110, in_production: 50 })).toEqual({ short: 30, toProduce: 0 })
  expect(sharedShortage({ stock: 80, outstanding: 80, in_production: 0 })).toEqual({ short: 0, toProduce: 0 })
})

it('marks a paid order that still waits for a product that is short', () => {
  const [rose] = items
  const order = { status: 'paid' as const, items: [{ ...rose, product_id: 'p', price: '1', normal_price: null, is_bonus: false, lead_time_days: null, stock: 80, made_to_order: false, outstanding: 110, in_production: 0 }], deliveries: [], returns: [] }
  const sent = { ...order, deliveries: [delivery('shipping', 500) as DeliveryOrder] }
  expect([isShortOfStock(order), isShortOfStock(sent), isShortOfStock({ ...order, status: 'confirmed' })]).toEqual([true, false, false])
})
