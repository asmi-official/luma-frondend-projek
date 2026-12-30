import { describe, expect, it } from 'vitest'
import type { DebitNoteDetail, PriceChoice } from '../../api/debitNote'
import { differenceOf, needsProof, startPrices, toPriceItems } from './priceClaim'

const item = (values: Partial<PriceChoice['items'][number]>) =>
  ({ item_id: 'a', name: 'Botol', unit: 'pcs', pack_unit: 'karton', pack_size: 100, received: 300, refunded: 100, quantity: 200, billed_price: 300_000, agreed_price: 280_000, agreement_no: 'HRG/1', difference: 40_000, ...values }) as PriceChoice['items'][number]

describe('a price that was too high', () => {
  it('starts with the agreed price, and only bills what was received and kept', () => {
    const goods = [item({}), item({ item_id: 'b', agreed_price: null })]
    const prices = startPrices(goods, null)
    expect(prices).toEqual({ a: 280_000, b: null })
    expect(differenceOf(goods[0], prices.a)).toBe(40_000)
    expect(toPriceItems(goods, prices)).toEqual([{ item_id: 'a' }])
    expect(needsProof(goods, prices)).toBe(false)
  })

  it('needs proof for a price nobody agreed to', () => {
    const goods = [item({ agreed_price: null })]
    expect(needsProof(goods, { a: 250_000 })).toBe(true)
    expect(toPriceItems(goods, { a: 250_000 })).toEqual([{ item_id: 'a', price: 250_000 }])
  })

  it('has nothing to claim when the right price is not lower', () => {
    expect(differenceOf(item({}), 300_000)).toBe(0)
    expect(toPriceItems([item({})], { a: 310_000 })).toEqual([])
  })

  it('shows what was asked before when a claim is changed', () => {
    const note = { items: [{ purchase_order_item_id: 'a', agreed_price: 2700 }] } as DebitNoteDetail
    expect(startPrices([item({}), item({ item_id: 'b' })], note)).toEqual({ a: 270_000, b: null })
  })
})
