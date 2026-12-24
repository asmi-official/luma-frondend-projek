import { describe, expect, it } from 'vitest'
import { toTransaction, type ApiTransaction } from './types'

const row: ApiTransaction = {
  id: 'a',
  transaction_no: 'TRX-20261224-9F2C41AB07DE',
  status: 'paid',
  status_note: null,
  subtotal: '32000.00',
  discount: '8000.00',
  tax: '3200.00',
  total: '35200.00',
  paid_at: '2026-12-24T03:15:00.000Z',
  created_at: '2026-12-24T03:14:00.000Z',
  payment_proof: null,
  is_test: false,
  company_id: 'b',
  source: { value_param: 'LUMA', description: 'Kasir LUMA' },
  payment_method: { value_param: ' Qris ' },
  company: { company_name: 'Pusat' },
  cashier: { full_name: 'Rina' },
  items: [{ id: 'i', product_name: 'Nasi', quantity: 2, normal_price: '20000.00', price: '16000.00' }],
}

describe('toTransaction', () => {
  it('turns API strings into numbers and names', () => {
    expect(toTransaction(row)).toMatchObject({
      number: row.transaction_no,
      date: row.paid_at,
      method: 'qris',
      source: 'Kasir LUMA',
      cashier: 'Rina',
      lines: [{ name: 'Nasi', quantity: 2, unitPrice: 16000 }],
      discount: 8000,
      total: 35200,
    })
  })

  it('shows when an unpaid sale was made, and survives a missing cashier', () => {
    expect(toTransaction({ ...row, status: 'pending', paid_at: null, cashier: null })).toMatchObject({ date: row.created_at, cashier: '-' })
  })
})
