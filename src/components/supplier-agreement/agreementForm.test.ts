import { expect, it } from 'vitest'
import type { SupplierAgreement } from '../../api/supplierAgreement'
import { findProblems, linesProblem, toDraft, toPricePayload } from './agreementForm'

const line = { name: 'Botol 30 ml', unit: 'pcs', pack: { unit: 'karton', size: 100 }, price: 280_000 }

it('shows a stored price per karton again, and sends it that way', () => {
  const prices = [{ name: 'Botol 30 ml', unit: 'pcs', unit_id: 'u', pack_unit: 'karton', pack_size: 100, price: 2800 }]
  const { lines } = toDraft({ kind: 'price', prices, max_amount: null, proof_url: null } as SupplierAgreement)
  expect(lines[0].price).toBe(280_000)
  expect(toPricePayload(lines[0])).toEqual({ name: 'Botol 30 ml', unit_id: 'u', price: 280_000, pack_unit: 'karton', pack_size: 100 })
})

it('says which product is not complete', () => {
  expect(linesProblem([])).toBe('Pilih minimal 1 barang')
  expect(linesProblem([line])).toBeUndefined()
  expect(linesProblem([{ ...line, price: null }])).toBe('Isi harga Botol 30 ml')
  expect(linesProblem([{ ...line, pack: { unit: 'karton', size: 0 } }])).toContain('Isi 1 karton')
})

it('only asks for a limit when there is one', () => {
  const draft = { ...toDraft(null), supplier_id: 's', ends_on: '2099-01-01', name: 'Ongkir' }
  expect(findProblems('cost', draft)).toEqual({})
  expect(findProblems('cost', { ...draft, isLimited: true })).toEqual({ max_amount: 'Batasnya wajib diisi' })
})
