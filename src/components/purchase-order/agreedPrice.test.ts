import { expect, it } from 'vitest'
import type { AgreedPrice } from '../../api/supplierAgreement'
import { withAgreedPrice } from './agreedPrice'

const prices = [{ name: 'Botol 30 ml', unit_id: 'u', unit: 'pcs', price: 2800 }] as AgreedPrice[]
const line = { name: 'botol 30 ML', unit: 'pcs', quantity: 3, price: 300_000, pack: { unit: 'karton', size: 100 }, is_packed: true }

it('fills in the agreed price for the unit it is bought in', () => {
  expect(withAgreedPrice(line, prices).price).toBe(280_000)
  expect(withAgreedPrice({ ...line, is_packed: false }, prices).price).toBe(2800)
})

it('leaves a product without an agreement, or in another unit, as it was', () => {
  expect(withAgreedPrice({ ...line, name: 'Tutup' }, prices).price).toBe(300_000)
  expect(withAgreedPrice({ ...line, unit: 'kg' }, prices).price).toBe(300_000)
})
