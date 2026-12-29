import { expect, it } from 'vitest'
import { hasMaterial, linesProblem, orderTotal, toFormField, toLinePayload } from './purchaseOrderForm'

const oil = { name: 'Bibit parfum', unit: 'liter', quantity: 2.5, price: 1_500_000 }
const bottle = { name: 'Botol 30 ml', unit: 'pcs', quantity: 300, price: 3_000 }

it('adds up every line', () => {
  expect(orderTotal([oil, bottle])).toBe(4_650_000)
})

it('says which material is not complete', () => {
  expect(linesProblem([])).toBe('Pilih minimal 1 barang')
  expect(linesProblem([oil, { ...bottle, price: null }])).toBe('Isi harga Botol 30 ml')
  expect(linesProblem([{ ...oil, quantity: 0 }])).toBe('Isi jumlah Bibit parfum')
  expect(linesProblem([oil, bottle])).toBeNull()
})

it('knows a material by its name, whatever the capitals', () => {
  expect(hasMaterial([oil], ' BIBIT parfum ')).toBe(true)
  expect(hasMaterial([oil], 'Bibit')).toBe(false)
})

it('leaves the name of the unit out of what is sent', () => {
  expect(toLinePayload(bottle)).toEqual({ name: 'Botol 30 ml', quantity: 300, price: 3_000 })
})

it('puts the messages about materials under the list', () => {
  expect(toFormField('items[1].price')).toBe('lines')
  expect(toFormField('needed_date')).toBe('needed_date')
  expect(toFormField('id')).toBeNull()
})
