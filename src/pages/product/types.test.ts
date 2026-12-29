import { expect, it } from 'vitest'
import type { Product } from '../../api/product'
import { EMPTY_PRODUCT, toProductForm, toProductPayload, type ProductFormValues } from './types'

const selling = { direct: true, supply: false }
const saved = (change: Partial<Product>) => ({ ...EMPTY_PRODUCT, stock: 7, bulk_price: null, min_order: null, lead_time_days: null, ...change }) as unknown as Product
const payload = (product: Product | undefined, change: Partial<ProductFormValues>) => toProductPayload({ ...(product ? toProductForm(product) : EMPTY_PRODUCT), ...change }, selling, product)

it('sends the stock only when it was changed', () => {
  expect(payload(undefined, { stock: 0 })).toHaveProperty('stock', 0)
  expect(payload(saved({}), { name: 'Kopi' })).not.toHaveProperty('stock')
  expect(payload(saved({}), { stock: 9 })).toHaveProperty('stock', 9)
  expect(payload(saved({}), { stock: 5, stock_reason: ' pecah ' })).toMatchObject({ stock: 5, stock_reason: 'pecah' })
})

it('never takes the amount that can be made for a stock', () => {
  const made = saved({ made_to_order: true, stock: 40 })
  expect(payload(made, {})).not.toHaveProperty('stock')
  expect(payload(made, { made_to_order: false })).toHaveProperty('stock', 0)
})
