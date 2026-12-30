import type { Deduction, OpenNote, Payable } from '../../api/debt'
import type { ClaimType } from '../../api/debitNote'

/** Why the bill is what it is, from the order down to what is still owed */
export function billRows({ order, deductions }: Pick<Payable, 'order' | 'deductions'>): [string, number][] {
  return [
    [order.closed_at ? 'Barang yang datang' : 'Total PO', order.payable + Number(order.credit_amount)],
    ...deductions.map(({ kind, no, amount }: Deduction): [string, number] => [`${kind === 'return' ? 'Return' : 'Debit note'} ${no}`, -amount]),
    ...(order.paid > 0 ? [['Sudah dibayar', -order.paid] as [string, number]] : []),
  ]
}

const SUBJECT: Record<ClaimType, string> = { promo: 'promo', bonus: 'bonus', price: 'salah harga', cost: 'biaya pengganti' }
export const noteTitle = ({ type }: Pick<OpenNote, 'type'>) => `Debit note ${SUBJECT[type]}`
