import { expect, it } from 'vitest'
import { describeStock, soldOutReason } from './productStock'

it('says what is used up: the product itself, or which materials', () => {
  expect(soldOutReason({ stock: 1, made_to_order: false })).toBeNull()
  expect(soldOutReason({ stock: 0, made_to_order: false })).toBe('Stok habis')
  expect(soldOutReason({ stock: 0, made_to_order: true, missing_materials: ['Cokelat bubuk', 'Susu'] })).toBe('Bahan baku habis: Cokelat bubuk, Susu')
  expect(soldOutReason({ stock: 0, made_to_order: true, missing_materials: [] })).toBe('Bahan baku belum diisi')
})

it('tells a stock from what can be made', () => {
  expect(describeStock({ stock: 1200, unit: 'botol', made_to_order: false })).toBe('Stok 1.200 botol')
  expect(describeStock({ stock: 40, unit: 'gelas', made_to_order: true })).toBe('Bisa dibuat 40 gelas')
})
