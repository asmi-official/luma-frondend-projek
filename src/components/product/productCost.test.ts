import { expect, it } from 'vitest'
import { costProblem, describeProfit, getProfit, isBigDifference, productPrice } from './productCost'

it('only shows a profit when both the cost and the price are known', () => {
  expect(getProfit(0, 20000)).toBeNull()
  expect(getProfit(7360, 0)).toBeNull()
  expect(describeProfit(getProfit(7360, 20000)!)).toBe('Untung Rp 12.640 (63%)')
  expect(describeProfit(getProfit(23100, 22000)!)).toBe('Rugi Rp 1.100')
})

it('takes the price the product is sold for', () => {
  expect(productPrice({ sell_price: '20000', bulk_price: '15000' }, false)).toBe(20000)
  expect(productPrice({ sell_price: '20000', bulk_price: '15000' }, true)).toBe(15000)
  expect(productPrice({ sell_price: '0', bulk_price: '15000' }, false)).toBe(15000)
  expect(productPrice({ sell_price: '0', bulk_price: null }, true)).toBe(0)
})

it('says what an automatic cost still misses', () => {
  expect(costProblem({ auto_cost: null })).toBeNull()
  expect(costProblem({ auto_cost: true, unpriced_materials: [] })).toBeNull()
  expect(costProblem({ auto_cost: true, unpriced_materials: null })).toBe('Belum punya bahan')
  expect(costProblem({ auto_cost: true, unpriced_materials: ['Susu', 'Gula'] })).toBe('Harga 2 bahan belum ada')
})

it('doubts a cost that doubles or halves, but not a first one', () => {
  expect(isBigDifference(9000, 19800)).toBe(true)
  expect(isBigDifference(9000, 4000)).toBe(true)
  expect(isBigDifference(9000, 9850)).toBe(false)
  expect(isBigDifference(0, 5000)).toBe(false)
})
