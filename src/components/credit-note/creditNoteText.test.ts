import { describe, expect, it } from 'vitest'
import { creditPill, describeUse, shortNo } from './creditNoteText'

const agreed = { approved_at: '2027-01-08T02:00:00Z', excess_use: null }

describe('creditNoteText', () => {
  it('shows what is left of a balance', () => {
    expect(creditPill({ status: 'balance', rest_balance: 200000, transfer_amount: 0 }).label).toBe('Saldo Rp 200.000')
    expect(creditPill({ status: 'balance', rest_balance: 0, transfer_amount: 0 }).label).toBe('Saldo Terpakai')
    expect(creditPill({ status: 'review', rest_balance: 0, transfer_amount: 0 }).label).toBe('Menunggu Owner')
  })

  it('says where the money went', () => {
    expect(describeUse({ ...agreed, bill_amount: 300000, balance_amount: 0, transfer_amount: 0 })).toBe('Tagihan -Rp 300.000')
    expect(describeUse({ ...agreed, bill_amount: 100000, balance_amount: 50000, transfer_amount: 0 })).toBe('Tagihan -Rp 100.000, saldo Rp 50.000')
    expect(describeUse({ approved_at: null, excess_use: 'transfer', bill_amount: 0, balance_amount: 0, transfer_amount: 0 })).toBe('Memotong tagihan, sisanya ditransfer')
  })

  it('shortens document numbers', () => {
    expect(shortNo('SO/2027/K7QD/0000031')).toBe('SO 0000031')
    expect(shortNo('X1')).toBe('X1')
  })
})
