import { describe, expect, it } from 'vitest'
import { findProblems, newPromo, toPayload, toPromoField, withForm, type PromoDraft } from './promoForm'

const rose = { id: 'p1', name: 'Parfum Rose', unit: 'botol' }
const filled: PromoDraft = { ...newPromo(), name: ' Promo Rose ', supplier_id: 's1', value: 5, products: [rose], starts_on: '2027-01-01', ends_on: '2027-01-31', claim_until: '2027-02-28' }

describe('findProblems', () => {
  it('accepts a complete promo', () => {
    expect(findProblems(filled)).toEqual({})
  })

  it('asks for the supplier and the last day to claim only when a supplier pays', () => {
    const missing = { ...filled, supplier_id: '', claim_until: '' }
    expect(Object.keys(findProblems(missing))).toEqual(['supplier_id', 'claim_until'])
    expect(findProblems({ ...missing, funded_by: 'self' })).toEqual({})
  })

  it('checks the dates against each other', () => {
    expect(findProblems({ ...filled, ends_on: '2026-12-31' }).ends_on).toBeDefined()
    expect(findProblems({ ...filled, claim_until: '2027-01-30' }).claim_until).toBeDefined()
  })

  it('needs both amounts and the free product for free goods', () => {
    expect(Object.keys(findProblems({ ...filled, form: 'goods' }))).toEqual(['buy_quantity', 'free_quantity', 'free_product'])
  })
})

describe('toPayload', () => {
  it('sends an empty limit as no limit, and an empty minimum as 1', () => {
    expect(toPayload(filled, 'c1', false)).toMatchObject({ name: 'Promo Rose', budget: null, min_quantity: 1, product_ids: ['p1'] })
  })

  it('leaves out what a promo of the business itself does not have', () => {
    const payload = toPayload({ ...filled, funded_by: 'self', form: 'goods', buy_quantity: 100, free_quantity: 5, free_product: rose }, 'c1', false)
    expect(payload).not.toHaveProperty('supplier_id')
    expect(payload).not.toHaveProperty('value')
    expect(payload).toMatchObject({ buy_quantity: 100, free_product_id: 'p1' })
    const typed = { id: null, source: 'other' as const, name: 'Botol kosong', unit: 'botol' }
    const goods = { ...filled, form: 'goods' as const, buy_quantity: 100, free_quantity: 5, free_product: typed }
    expect(toPayload(goods, 'c1', false)).toMatchObject({ free_goods: { source: 'other', name: 'Botol kosong', unit: 'botol' } })
    expect(findProblems({ ...goods, free_product: { ...typed, unit: ' ' } }).free_product).toBe('Isi satuan barang gratisnya')
  })
})

it('clears the value when it starts to mean something else', () => {
  expect(withForm({ ...filled, budget: 2_000_000 }, 'amount')).toMatchObject({ value: 0, budget: 2_000_000 })
  expect(withForm({ ...filled, budget: 2_000_000 }, 'goods')).toMatchObject({ value: 0, budget: 0 })
})

it('puts errors of the API on the field they are about', () => {
  expect(toPromoField('product_ids[2]')).toBe('products')
  expect(toPromoField('claim_until')).toBe('claim_until')
  expect(toPromoField('company_id')).toBeNull()
})
