import { describe, expect, it } from 'vitest'
import type { MenuProduct } from '../../api/customerMenu'
import { MAX_PORTIONS, summarizeOrder, withQuantity } from './menuOrder'

const product = (id: string, normal_price: number, price = normal_price, is_available = true): MenuProduct => ({
  id, name: id, category: 'Menu', description: null, photo_url: null, normal_price, price, promo: null, is_available,
})

describe('customer order', () => {
  it('sets portions, stops at the maximum and drops a product at zero', () => {
    expect(withQuantity({ a: 1 }, 'b', 2)).toEqual({ a: 1, b: 2 })
    expect(withQuantity({}, 'a', MAX_PORTIONS + 1)).toEqual({ a: MAX_PORTIONS })
    expect(withQuantity({ a: 1, b: 2 }, 'a', 0)).toEqual({ b: 2 })
  })

  it('adds up promo prices, savings and tax', () => {
    const order = summarizeOrder([product('a', 10000, 8000), product('b', 5000)], { a: 2, b: 1 }, 10)
    expect(order).toMatchObject({ portions: 3, savings: 4000, subtotal: 21000, tax: 2100, total: 23100 })
  })

  it('leaves out products that are sold out or gone from the menu', () => {
    const order = summarizeOrder([product('a', 10000, 10000, false), product('b', 5000)], { a: 1, b: 1, gone: 3 }, 0)
    expect(order.lines.map((line) => line.product.id)).toEqual(['b'])
    expect(order.total).toBe(5000)
  })
})
