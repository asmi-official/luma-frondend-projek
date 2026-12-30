import { describe, expect, it } from 'vitest'
import type { Shop, ShopProduct } from '../../api/shop'
import { clampQuantity, describeFirst, describeMinOrder, filterProducts, fitAmount, minAmount, packSuggestion, quantityStep, summarizeCart, toOrderItem } from './cart'

const product = (id: string, company_id: string, price: number, min_order: number): ShopProduct => ({
  id, company_id, name: `Produk ${id}`, category: company_id, description: null, photo_url: null, unit: 'botol', price, min_order, lead_time_days: null, pack: null, promo: null,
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
    const cart = summarizeCart(shop, { '1': { packs: 0, loose: 100 }, '2': { packs: 0, loose: 3 }, hilang: { packs: 0, loose: 9 } })
    expect(cart.groups.map(({ branch, lines }) => [branch.id, lines.map(({ amount }) => amount.loose)])).toEqual([['a', [500]], ['b', [3]]])
    expect(cart.total).toBe(12_500_000.3)
  })

  it('filters by branch, category and words together', () => {
    const ids = (filter: Partial<Parameters<typeof filterProducts>[1]>) =>
      filterProducts(shop.products, { search: '', branchId: null, category: null, ...filter }).map(({ id }) => id)
    expect([ids({}), ids({ branchId: 'b' }), ids({ branchId: 'b', search: ' PRODUK 3' }), ids({ category: 'a', branchId: 'b' })]).toEqual([['1', '2', '3'], ['2', '3'], ['3'], []])
  })
})

describe('products sold per karton', () => {
  const both: ShopProduct = { ...product('4', 'a', 25000, 24), pack: { unit: 'karton', size: 24, price: 576000 } }
  const packOnly: ShopProduct = { ...both, price: null, min_order: 48 }

  it('keeps an amount within what is sold', () => {
    expect([minAmount(both), minAmount({ ...both, min_order: 30 }), minAmount(packOnly)]).toEqual([{ packs: 1, loose: 0 }, { packs: 0, loose: 30 }, { packs: 2, loose: 0 }])
    expect(fitAmount(packOnly, { packs: 0, loose: 50 })).toEqual({ packs: 3, loose: 0 })
    expect(fitAmount(both, { packs: 0, loose: 6 })).toEqual({ packs: 0, loose: 24 })
    expect(fitAmount({ ...both, pack: null }, { packs: 2, loose: 0 })).toEqual({ packs: 0, loose: 0 })
    expect([describeMinOrder(both), describeMinOrder(packOnly)]).toEqual(['24 botol', '2 karton'])
    expect([describeFirst(both), describeFirst({ ...both, min_order: 30 })]).toEqual(['1 karton', '30 botol'])
  })

  it('charges each unit its own price and sends both', () => {
    const { lines, total } = summarizeCart({ ...shop, products: [both] }, { '4': { packs: 10, loose: 6 } })
    expect(total).toBe(5_910_000)
    expect(toOrderItem(lines[0])).toEqual({ product_id: '4', quantity: 6, packs: 10, pack_size: 24 })
  })

  it('suggests a karton only when that is cheaper', () => {
    expect(packSuggestion(both, { packs: 1, loose: 30 })).toEqual({ text: '30 botol = 1 karton + 6 botol', saving: 24000, amount: { packs: 2, loose: 6 } })
    expect(packSuggestion(both, { packs: 1, loose: 6 })).toBeNull()
    expect(packSuggestion({ ...both, price: 24000 }, { packs: 0, loose: 30 })).toBeNull()
  })
})
