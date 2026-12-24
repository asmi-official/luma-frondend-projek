import { describe, expect, it } from 'vitest'
import type { PaymentMethodItem } from '../../api/paymentMethod'
import type { Promo, PromoItemProduct } from '../../api/promo'
import { getActiveMethods, getCashSuggestions, getOrderTotals, getProductPromos, isQrisTest } from './types'

const promo = (fields: Partial<Promo>, ...products: Partial<PromoItemProduct>[]) =>
  ({ name: 'Promo', ...fields, products: products.map((product) => ({ sell_price: '20000.00', promo_discount: null, ...product })) }) as Promo

describe('getProductPromos', () => {
  it('prices each discount type', () => {
    const promos = getProductPromos([
      promo({ discount_type: 'percentage', discount_value: '20.00' }, { id: 'a' }),
      promo({ discount_type: 'fixed', discount_value: '5000.00' }, { id: 'b' }),
      // The API stores no usable shared value for a special price
      promo({ discount_type: 'special_price', discount_value: 'NaN' }, { id: 'c', promo_discount: '15000.00' }),
    ])

    expect(promos.get('a')).toMatchObject({ price: 16000, label: '-20%' })
    expect(promos.get('b')).toMatchObject({ price: 15000, label: '-Rp5.000' })
    expect(promos.get('c')).toMatchObject({ price: 15000, label: 'Harga Spesial' })
  })

  it('never goes below zero', () => {
    const promos = getProductPromos([promo({ discount_type: 'fixed', discount_value: '50000' }, { id: 'a' })])
    expect(promos.get('a')?.price).toBe(0)
  })

  it('ignores promos that do not make the product cheaper', () => {
    const promos = getProductPromos([
      promo({ discount_type: 'special_price' }, { id: 'a', promo_discount: '25000' }, { id: 'b', promo_discount: null }),
      promo({ discount_type: 'percentage', discount_value: '0' }, { id: 'c' }),
    ])
    expect(promos.size).toBe(0)
  })
})

const item = (value_param: string, active: boolean) => ({ active, key_payment: { value_param } }) as PaymentMethodItem

describe('getActiveMethods', () => {
  it('gives the methods that are on in the menu', () => {
    expect(getActiveMethods([item('Tunai', true), item('QRIS', false)])).toEqual(['cash'])
    expect(getActiveMethods([item(' qris ', true), item('TUNAI', false)])).toEqual(['qris'])
  })

  it('ignores methods the cashier does not have, and is empty when nothing was added', () => {
    expect(getActiveMethods([item('Virtual Account', true)])).toEqual([])
    expect(getActiveMethods([])).toEqual([])
  })
})

describe('isQrisTest', () => {
  const via = (environment: 'sandbox' | 'production', method: PaymentMethodItem) => ({ ...method, payment_gateway: { environment, is_connected: true } })

  it('is only on while QRIS itself goes to Sandbox', () => {
    expect(isQrisTest([via('sandbox', item('QRIS', true))])).toBe(true)
    expect(isQrisTest([via('production', item('QRIS', true)), via('sandbox', item('VA', true))])).toBe(false)
    expect(isQrisTest([via('sandbox', item('QRIS', false)), { ...item('Tunai', true), payment_gateway: null }])).toBe(false)
  })
})

describe('getOrderTotals', () => {
  it("adds the branch's own tax, rounded to whole rupiah", () => {
    expect(getOrderTotals(25000, 0)).toEqual({ subtotal: 25000, tax: 0, total: 25000 })
    expect(getOrderTotals(12345, 11)).toEqual({ subtotal: 12345, tax: 1358, total: 13703 })
    expect(getOrderTotals(10000, 2.5)).toEqual({ subtotal: 10000, tax: 250, total: 10250 })
  })
})

describe('getCashSuggestions', () => {
  it('gives the next banknotes above the total, each once', () => {
    expect(getCashSuggestions(27500)).toEqual([30000, 50000, 100000])
    expect(getCashSuggestions(92000)).toEqual([100000])
    expect(getCashSuggestions(50000)).toEqual([100000])
  })
})
