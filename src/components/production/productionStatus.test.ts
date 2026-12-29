import { expect, it } from 'vitest'
import { describeResult, toMissingLines } from './productionStatus'

const material = (name: string, short: number) => ({ name, unit: 'liter', needed: 10, stock: 10 - short, short })

it('orders only the materials that are short, rounded up to two decimals', () => {
  const lines = toMissingLines({ materials: [material('Bibit', 0.4), material('Alkohol', 0), material('Pewarna', 0.001), material('Etanol', 1.1)] })
  expect(lines.map(({ name, quantity }) => [name, quantity])).toEqual([['Bibit', 0.4], ['Pewarna', 0.01], ['Etanol', 1.1]])
})

it('tells nothing came out apart from not done yet', () => {
  expect([null, 0, 1196].map((result_quantity) => describeResult({ result_quantity, unit: 'botol' }))).toEqual(['-', '0 botol', '1.196 botol'])
})
