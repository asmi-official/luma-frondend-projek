import { expect, it } from 'vitest'
import { toFreeGoodsOptions } from './freeGoodsOptions'

const materials = [{ name: 'Botol kosong', unit: 'pcs', stock: 40 }]
const products = [{ id: 'p1', name: 'Rose', unit: 'botol', stock: 3 }]

it('offers what was typed as goods without stock, before Inventory and Produk', () => {
  const options = toFreeGoodsOptions('Botol', 'botol', materials, products)
  expect(options.map(({ label, note }) => [label, note])).toEqual([['Tambah “Botol”', 'Tanpa stok'], ['Botol kosong', 'Stok 40 pcs'], ['Rose', 'Stok 3 botol']])
  expect(options.map(({ goods }) => goods)).toEqual([
    { id: null, source: 'other', name: 'Botol', unit: 'botol' },
    { id: null, source: 'material', name: 'Botol kosong', unit: 'pcs' },
    { id: 'p1', name: 'Rose', unit: 'botol' },
  ])
})

it('adds nothing before anything was typed', () => {
  expect(toFreeGoodsOptions('', 'botol', [], products)).toHaveLength(1)
})
