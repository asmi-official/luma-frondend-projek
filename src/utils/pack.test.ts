import { expect, it } from 'vitest'
import { describePack, describePacked, describePriced, formatPacked, lineName, splitPacks } from './pack'

const bottles = { unit: 'botol', pack_unit: 'karton', pack_size: 24 }

it('opens an amount into karton and loose units', () => {
  expect(formatPacked({ ...bottles, quantity: 246 })).toBe('10 karton + 6 botol')
  expect(formatPacked({ ...bottles, quantity: 6 })).toBe('6 botol')
  expect(formatPacked({ ...bottles, quantity: 0 })).toBe('0 botol')
  expect(formatPacked({ quantity: 246, unit: 'botol' })).toBe('246 botol')
  expect(splitPacks(7.5, 2.5)).toEqual({ packs: 3, loose: 0 })
})

it('names the contents of whole karton', () => {
  expect(describePacked({ ...bottles, quantity: 240 })).toBe('10 karton, isi 24 botol')
  expect(describePack(bottles)).toBe('1 karton = 24 botol')
  expect(describePack({ unit: 'botol' })).toBeNull()
})

it('shows the price in the unit it was bought in', () => {
  expect(describePriced({ ...bottles, quantity: 48, price: 24000 }).replace(/\s/g, ' ')).toBe('2 karton, isi 24 botol x Rp 576.000')
  expect(describePriced({ ...bottles, quantity: 5, price: 24000 }).replace(/\s/g, ' ')).toBe('5 botol x Rp 24.000 per botol')
})

it('tells the loose line of a product apart', () => {
  const lines = [{ product_name: 'Rose', pack_unit: 'karton' }, { product_name: 'Rose' }, { product_name: 'Oud' }]
  expect(lines.map((line) => lineName(line, lines))).toEqual(['Rose', 'Rose, lepas', 'Oud'])
})
