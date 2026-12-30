import { describe, expect, it } from 'vitest'
import { toTransaction, type ApiTransaction } from './types'

const row: ApiTransaction = {
  id: 'a',
  transaction_no: 'TRX-20261224-9F2C41AB07DE',
  status: 'paid',
  status_note: null,
  subtotal: '32000.00',
  discount: '8000.00',
  tax_rate: '10.00',
  tax: '3200.00',
  total: '35200.00',
  cash_received: null,
  refunded_at: null,
  refund_restocked: null,
  refunder: null,
  paid_at: '2026-12-24T03:15:00.000Z',
  created_at: '2026-12-24T03:14:00.000Z',
  payment_proof: null,
  sales_order_id: null,
  return_order_id: null,
  is_test: false, customer_name: null, customer_phone: null, invoice_sent_at: null, invoice_error: null, delivered_at: null,
  company_id: 'b',
  source: { value_param: 'LUMA', description: 'Kasir LUMA' },
  payment_method: { value_param: ' Qris ' },
  company: { company_name: 'Pusat' },
  cashier: { full_name: 'Rina' },
  items: [{ id: 'i', product_name: 'Nasi', quantity: 2, normal_price: '20000.00', price: '16000.00', made_to_order: false }],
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
      taxRate: 10,
      total: 35200,
      cashReceived: null,
      refund: null,
    })
  })

  it('names a bank transfer for a Sales Order, instead of taking it for cash', () => {
    const transfer = { ...row, sales_order_id: 's', payment_method: { value_param: 'Transfer Bank' }, customer_name: 'Sari', customer_phone: '0812' }
    expect(toTransaction(transfer)).toMatchObject({ method: 'transfer', salesOrderId: 's', customer: { name: 'Sari' } })
  })

  it('keeps the money received, and who cancelled the sale', () => {
    const refunded = { ...row, status: 'refunded' as const, cash_received: '50000.00', refunded_at: '2026-12-24T04:00:00.000Z', refunder: { full_name: 'Budi' } }
    expect(toTransaction(refunded)).toMatchObject({ cashReceived: 50000, refund: { date: refunded.refunded_at, by: 'Budi' } })
  })

  it('shows when an unpaid sale was made, and survives a missing cashier', () => {
    expect(toTransaction({ ...row, status: 'pending', paid_at: null, cashier: null })).toMatchObject({ date: row.created_at, cashier: '-' })
  })
})
