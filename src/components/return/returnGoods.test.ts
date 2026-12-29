import { expect, it } from 'vitest'
import { accountNumberOf, toReturnItems, valueOfGoods } from './returnGoods'

const goods = [{ item_id: 'rose', price: 25_000 }, { item_id: 'oil', price: 333.33 }]

it('counts what the returned goods cost, in whole rupiah', () => {
  expect(valueOfGoods(goods, { rose: 3, oil: 1.5 })).toBe(75_500)
  expect(valueOfGoods(goods, {})).toBe(0)
})

it('sends only the goods with an amount', () => {
  expect(toReturnItems({ rose: 3, oil: 0 })).toEqual([{ item_id: 'rose', quantity: 3 }])
})

it('finds the number to copy in the account text', () => {
  expect(accountNumberOf('BCA 777-000 1234 a.n. Rina 88')).toBe('7770001234')
  expect(accountNumberOf('Mandiri a.n. Rina')).toBe('')
})
