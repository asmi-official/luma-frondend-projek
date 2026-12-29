import { expect, it } from 'vitest'
import { describeGoods, goodsOf, goodsStatusOf, paymentStatusOf, restOf } from './purchaseOrderStatus'

const PAID = '2027-01-03T03:15:00Z'
const UNANSWERED = { approved_at: null, change_requested_at: null }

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
  expect(goodsStatusOf({ ...ordered, approved_at: null, change_requested_at: PAID }).label).toBe('Supplier Minta Diubah')
  expect(goodsStatusOf({ ...ordered, approved_at: PAID, change_requested_at: PAID }).label).toBe('Resmi, Menunggu Barang')
})

it('has no payment status after it was cancelled', () => {
  expect(paymentStatusOf({ status: 'cancelled', paid_at: null })).toBeNull()
  expect(paymentStatusOf({ status: 'ordered', paid_at: null })?.label).toBe('Belum Dibayar')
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
