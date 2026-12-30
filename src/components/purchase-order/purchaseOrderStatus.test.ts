import { expect, it } from 'vitest'
import type { PurchasePayment } from '../../api/purchaseOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { describeGoods, goodsOf, goodsStatusOf, paymentStatusOf, restOf } from './purchaseOrderStatus'

const PAID = '2027-01-03T03:15:00Z'
const FULL = { payment_term: 'full', due_date: null, paid: 0, remaining: 0, due_now: 0 } as const
const UNANSWERED = { approved_at: null, change_requested_at: null, payments: [] }

it('is finished only when the goods are in and paid', () => {
  expect(goodsStatusOf({ ...UNANSWERED, status: 'received', paid_at: null, closed_at: null }).label).toBe('Barang Lengkap')
  expect(goodsStatusOf({ ...UNANSWERED, status: 'received', paid_at: PAID, closed_at: null }).label).toBe('Selesai')
  expect(goodsStatusOf({ ...UNANSWERED, status: 'partial', paid_at: PAID, closed_at: null }).label).toBe('Datang Sebagian')
})

it('does not call an order complete when the rest never came', () => {
  expect(goodsStatusOf({ ...UNANSWERED, status: 'received', paid_at: null, closed_at: PAID }).label).toBe('Sisa Ditutup')
})

it('says what the supplier answered while nothing arrived', () => {
  const ordered = { status: 'ordered', paid_at: null, closed_at: null } as const
  expect(goodsStatusOf({ ...ordered, ...UNANSWERED }).label).toBe('Menunggu Supplier')
  expect(goodsStatusOf({ ...ordered, ...UNANSWERED, change_requested_at: PAID }).label).toBe('Supplier Minta Diubah')
  expect(goodsStatusOf({ ...ordered, ...UNANSWERED, approved_at: PAID, change_requested_at: PAID }).label).toBe('Resmi, Menunggu Barang')
})

it('has no payment status after it was cancelled', () => {
  const unpaid = { ...FULL, status: 'ordered' as const, paid_at: null, payments: [], remaining: 100, due_now: 100 }
  expect(paymentStatusOf({ ...unpaid, status: 'cancelled' })).toBeNull()
  expect(paymentStatusOf(unpaid)?.label).toBe('Belum Dibayar')
})

it('says which part of the money is still open', () => {
  const order = { ...FULL, status: 'ordered' as const, paid_at: null, payments: [], remaining: 100000, due_now: 30000, payment_term: 'deposit' as const }
  expect(paymentStatusOf(order)?.label).toBe('DP Belum Dibayar')
  expect(paymentStatusOf({ ...order, paid: 30000, remaining: 70000, due_now: 70000 })?.label).toBe(`Sisa ${formatRupiahWithPrefix(70000)}`)
  expect(paymentStatusOf({ ...order, payment_term: 'tempo', due_now: 100000 })?.label).toBe('Tempo')
  expect(paymentStatusOf({ ...order, payment_term: 'tempo', due_now: 100000, due_date: '2999-01-01' })?.label).toBe(`Sisa ${formatRupiahWithPrefix(100000)}`)
  expect(paymentStatusOf({ ...order, payment_term: 'tempo', due_now: 100000, due_date: '2020-01-01' })?.label).toBe(`Telat ${formatRupiahWithPrefix(100000)}`)
})

it('counts what is left without rounding noise', () => {
  expect(restOf({ quantity: 0.3, received: 0.1 })).toBe(0.2)
})

it('names the goods of an arrival as they were ordered', () => {
  const items = [{ id: 'a', name: 'Bibit parfum', unit: 'liter' }]
  const receipt = { items: [{ purchase_order_item_id: 'a', quantity: 1.5, rejected_quantity: 0.5, reject_reason: 'bocor', bonus_quantity: 0, excess_quantity: 0 }] }
  expect(describeGoods(goodsOf(receipt, items))).toBe('Bibit parfum 1,5 liter')
  expect(goodsOf(receipt, items, 'rejected_quantity')).toMatchObject([{ quantity: 0.5, reason: 'bocor' }])
  expect(goodsOf(receipt, items, 'bonus_quantity')).toEqual([])
})

it('is only settled once the supplier has the money', () => {
  const orderWith = (state: PurchasePayment['state'], sent_at: string | null = PAID) => ({
    ...FULL,
    ...UNANSWERED,
    status: 'received' as const,
    paid_at: PAID,
    closed_at: null,
    payments: [{ state, sent_at } as PurchasePayment],
  })
  expect(paymentStatusOf(orderWith('waiting'))?.label).toBe('Dibayar, Menunggu Dicek')
  expect(paymentStatusOf(orderWith('denied'))?.label).toBe('Uang Belum Diterima')
  expect(paymentStatusOf(orderWith('received'))?.label).toBe('Lunas')
  expect(goodsStatusOf(orderWith('waiting')).label).toBe('Barang Lengkap')
  expect(goodsStatusOf(orderWith('received')).label).toBe('Selesai')
  // Without WhatsApp nobody would ever answer
  expect(paymentStatusOf(orderWith('waiting', null))?.label).toBe('Lunas')
})
