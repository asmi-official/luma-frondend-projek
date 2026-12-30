import { expect, it } from 'vitest'
import { agreementPills, canClaim, formatClaimable } from './agreementText'

const labels = (values: Partial<Parameters<typeof agreementPills>[0]>) => agreementPills({ status: 'active', supplier_name: 'Wangi', starts_on: '2027-01-01', ends_on: '2027-01-31', ...values }, '2027-01-10').map(({ label }) => label)

it('says whether it is agreed and still runs', () => {
  expect(labels({})).toEqual(['Resmi'])
  expect(labels({ supplier_name: null })).toEqual(['Aktif'])
  expect(labels({ ends_on: '2027-01-09' })).toEqual(['Resmi', 'Masanya selesai'])
  expect(labels({ status: 'proposed' })).toEqual(['Menunggu Supplier'])
})

it('bills a cost whenever it is agreed, the rest only when something is open', () => {
  expect(canClaim({ type: 'cost', status: 'active', claimable: null })).toBe(true)
  expect(canClaim({ type: 'price', status: 'active', claimable: { amount: 0, quantity: null, unit: null } })).toBe(false)
  expect(formatClaimable({ claimable: { amount: 90_000, quantity: 25, unit: 'botol' } })).toBe('25 botol')
  expect(formatClaimable({ claimable: null })).toBe('-')
})
