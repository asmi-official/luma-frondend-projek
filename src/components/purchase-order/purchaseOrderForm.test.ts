import { expect, it } from 'vitest'
import { bonusProblem, buyLoose, buyPacked, fromMaterial, hasMaterial, linesProblem, orderTotal, toBonusLine, toFormField, stockAmount, toLinePayload } from './purchaseOrderForm'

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

it('buys a known material per karton again, and converts to the small unit and back', () => {
  const line = { ...fromMaterial({ name: 'Botol', unit: 'pcs', last_price: 2500, pack_unit: 'karton', pack_size: 48 } as Parameters<typeof fromMaterial>[0]), quantity: 10 }
  expect(line).toMatchObject({ is_packed: true, price: 120_000 })
  expect(stockAmount(line)).toBe(480)
  expect(orderTotal([line])).toBe(1_200_000)
  expect(toLinePayload(line)).toEqual({ name: 'Botol', quantity: 10, price: 120_000, pack_unit: 'karton', pack_size: 48 })
  expect(buyLoose(line)).toMatchObject({ is_packed: false, quantity: 480, price: 2500 })
  expect(toLinePayload(buyLoose(line))).toEqual({ name: 'Botol', quantity: 480, price: 2500 })
  expect(buyPacked(buyLoose(line))).toMatchObject({ quantity: 10, price: 120_000 })
})

it('asks for the contents of a new karton', () => {
  const line = { ...bottle, is_packed: true, pack: { unit: 'karton', size: 0 } }
  expect(linesProblem([line])).toBe('Botol 30 ml: Isi 1 karton wajib diisi, lebih dari 1')
  expect(linesProblem([{ ...line, unit: 'karton' }])).toContain('Pilih nama lain')
})

it('sends free goods without a price, loose unless the karton is new', () => {
  const known = { ...fromMaterial({ name: 'Botol', unit: 'pcs', last_price: 2500, pack_unit: 'karton', pack_size: 48 } as Parameters<typeof fromMaterial>[0]) }
  const bonus = toBonusLine(known)
  expect(bonusProblem([bonus])).toBe('Isi jumlah bonus Botol')
  expect(toLinePayload({ ...bonus, quantity: 20 })).toEqual({ name: 'Botol', quantity: 20, is_bonus: true })
  expect(toBonusLine({ ...known, unit_id: 'pcs' }).is_packed).toBe(true)
  expect([toFormField('items[1].quantity', 1), toFormField('items[0].price', 1), toFormField('discount_amount')]).toEqual(['bonuses', 'lines', 'discount'])
})
