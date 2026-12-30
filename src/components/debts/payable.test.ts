import { expect, it } from 'vitest'
import type { Payable } from '../../api/debt'
import { billRows } from './payable'

it('counts down from the order to what is still owed, with every deduction named', () => {
  const order = { payable: 2_850_000, credit_amount: '150000', paid: 1_000_000, remaining: 1_850_000, closed_at: null } as unknown as Payable['order']
  const rows = billRows({
    order,
    deductions: [
      { kind: 'return', id: 'r', no: 'RT/5', name: null, amount: 100_000 },
      { kind: 'debit_note', id: 'd', no: 'DN/3', name: 'Salah harga', amount: 50_000 },
    ],
  })
  expect(rows).toEqual([['Total PO', 3_000_000], ['Return RT/5', -100_000], ['Debit note DN/3', -50_000], ['Sudah dibayar', -1_000_000]])
  expect(rows.reduce((sum, [, amount]) => sum + amount, 0)).toBe(order.remaining)
})
