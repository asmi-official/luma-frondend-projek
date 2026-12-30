import { expect, it } from 'vitest'
import { forfeitedOf } from './forfeited'

const order = { deposit_amount: '3000000.00', deposit_refundable: false, bill: { transferred: 3_500_000 } }

it('only forfeits the agreed deposit, and only when the customer calls it off', () => {
  expect(forfeitedOf(order, 'customer')).toBe(3_000_000)
  expect(forfeitedOf(order, 'seller')).toBe(0)
  expect(forfeitedOf(order, null)).toBe(0)
  expect(forfeitedOf({ ...order, deposit_refundable: true }, 'customer')).toBe(0)
  expect(forfeitedOf({ ...order, bill: { transferred: 1_000_000 } }, 'customer')).toBe(1_000_000)
})
