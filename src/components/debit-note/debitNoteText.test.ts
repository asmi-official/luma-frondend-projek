import { describe, expect, it } from 'vitest'
import type { DebitNote, Repayment } from '../../api/debitNote'
import { formatRemaining, notePill } from './debitNoteText'

const open = { status: 'open', payments: [], paid_amount: 0 } as Pick<DebitNote, 'status' | 'payments' | 'paid_amount'>
const waiting = (method: Repayment['method']) => ({ ...open, payments: [{ status: 'waiting', method } as Repayment] })

describe('notePill', () => {
  it('is only paid once the business accepted it', () => {
    expect(notePill(open).label).toBe('Resmi, Belum Lunas')
    expect(notePill(waiting('transfer')).label).toBe('Cek Bukti')
    expect(notePill(waiting('goods')).label).toBe('Menunggu Barang')
    expect(notePill({ ...open, status: 'paid' }).label).toBe('Lunas')
  })

  it('says when a part came in', () => {
    expect(notePill({ ...open, paid_amount: 1000 }).label).toBe('Belum Lunas, Sebagian')
  })
})

it('writes what is left of free products as goods or money', () => {
  const promo = { free_product: { id: 'p', name: 'Rose', unit: 'botol' } } as DebitNote['promo']
  expect(formatRemaining({ remaining: 90_000, remaining_quantity: 5, promo })).toMatch(/^5 botol, atau Rp.90\.000$/)
  expect(formatRemaining({ remaining: 90_000, remaining_quantity: null, promo })).toMatch(/^Rp.90\.000$/)
})
