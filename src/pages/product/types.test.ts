import { describe, expect, it } from 'vitest'
import type { Product } from '../../api/product'
import { convertMinOrder, EMPTY_PRODUCT, toProductForm, toProductPayload, type ProductFormValues } from './types'

const selling = { direct: true, supply: false }
const saved = (change: Partial<Product>) => ({ ...EMPTY_PRODUCT, stock: 7, bulk_price: null, min_order: null, lead_time_days: null, ...change }) as unknown as Product
const payload = (product: Product | undefined, change: Partial<ProductFormValues>) => toProductPayload({ ...(product ? toProductForm(product) : EMPTY_PRODUCT), ...change }, selling, product)

it('sends the stock only when it was changed', () => {
  expect(payload(undefined, { stock: 0 })).toHaveProperty('stock', 0)
  expect(payload(saved({}), { name: 'Kopi' })).not.toHaveProperty('stock')
  expect(payload(saved({}), { stock: 9 })).toHaveProperty('stock', 9)
  expect(payload(saved({}), { stock: 5, stock_reason: ' pecah ' })).toMatchObject({ stock: 5, stock_reason: 'pecah' })
})

it('sends how the cost is filled in only when somebody chose it', () => {
  expect(payload(undefined, { cost_price: 5000 })).not.toHaveProperty('auto_cost')
  expect(payload(saved({}), { name: 'Kopi' })).not.toHaveProperty('auto_cost')
  expect(payload(saved({}), { auto_cost: false })).toHaveProperty('auto_cost', false)
  expect(payload(saved({}), { auto_cost: true, extra_cost: 500 })).toMatchObject({ auto_cost: true, extra_cost: 500 })
  expect(payload(saved({ auto_cost: true, extra_cost: '500' }), {})).toMatchObject({ extra_cost: 500 })
})

it('never takes the amount that can be made for a stock', () => {
  const made = saved({ made_to_order: true, stock: 40 })
  expect(payload(made, {})).not.toHaveProperty('stock')
  expect(payload(made, { made_to_order: false })).toHaveProperty('stock', 0)
})

describe('sold per karton', () => {
  const both = { direct: true, supply: true }
  const karton = saved({ unit: 'botol', pack_unit: 'karton', pack_size: 24, pack_price: '576000', min_order: 48 })

  it('types the minimum order in karton when only those are sold', () => {
    const form = toProductForm(karton)
    expect(form).toMatchObject({ is_pack_only: true, min_order: 2, pack_price: 576000 })
    expect(toProductPayload(form, both, karton)).toMatchObject({ min_order: 48, bulk_price: '', pack_unit: 'karton', pack_size: 24, pack_price: 576000 })
    expect([convertMinOrder(form, false), convertMinOrder({ ...form, is_pack_only: false, min_order: 30 }, true)]).toEqual([48, 2])
  })

  it('takes the karton off, and leaves it alone where it cannot be filled in', () => {
    expect(toProductPayload({ ...toProductForm(karton), pack: null, is_pack_only: false, bulk_price: 25000 }, both, karton)).toMatchObject({ pack_unit: '', pack_size: '', pack_price: '', bulk_price: 25000 })
    expect(payload(karton, {})).not.toHaveProperty('pack_unit')
  })
})
