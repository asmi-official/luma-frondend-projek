import { describe, expect, it } from 'vitest'
import type { Shop, ShopProduct } from '../../api/shop'
import { clampQuantity, filterProducts, quantityStep, summarizeCart } from './cart'

const product = (id: string, company_id: string, price: number, min_order: number): ShopProduct => ({
  id, company_id, name: `Produk ${id}`, category: company_id, description: null, photo_url: null, unit: 'botol', price, min_order, lead_time_days: null,
})
const shop: Shop = {
  id: 'toko',
  name: 'Toko',
  branches: ['a', 'b'].map((id) => ({ id, name: id, address: null, sells_direct: false })),
  products: [product('1', 'a', 25000, 500), product('2', 'b', 0.1, 3), product('3', 'b', 5, 1)],
}

describe('shop cart', () => {
  it('steps and clamps by the minimum order', () => {
    expect([1, 5, 300, 500, 1000].map(quantityStep)).toEqual([1, 1, 100, 100, 1000])
    expect([clampQuantity(10, 500), clampQuantity(NaN, 5), clampQuantity(7.9, 5), clampQuantity(1e12, 5)]).toEqual([500, 5, 7, 10_000_000])
  })

  it('groups per branch, follows a raised minimum, and drops products that are gone', () => {
    const cart = summarizeCart(shop, { '1': 100, '2': 3, hilang: 9 })
    expect(cart.groups.map(({ branch, lines }) => [branch.id, lines.map(({ quantity }) => quantity)])).toEqual([['a', [500]], ['b', [3]]])
    expect(cart.total).toBe(12_500_000.3)
  })

  it('filters by branch, category and words together', () => {
    const ids = (filter: Partial<Parameters<typeof filterProducts>[1]>) =>
      filterProducts(shop.products, { search: '', branchId: null, category: null, ...filter }).map(({ id }) => id)
    expect([ids({}), ids({ branchId: 'b' }), ids({ branchId: 'b', search: ' PRODUK 3' }), ids({ category: 'a', branchId: 'b' })]).toEqual([['1', '2', '3'], ['2', '3'], ['3'], []])
  })
})
