import { expect, it } from 'vitest'
import type { SalesOrderItem } from '../../api/salesOrder'
import { isWaitingForRefund, orderStatusOf, readyDate } from './orderStatus'

const items = (...days: (number | null)[]) => days.map((lead_time_days, id) => ({ id: String(id), lead_time_days }) as SalesOrderItem)

it('is ready with its slowest product, and unknown until it starts or when a product has no lead time', () => {
  const started_at = '2026-12-28T10:00:00.000Z'
  expect(readyDate({ started_at, items: items(3, 14) })?.toISOString()).toBe('2027-01-11T10:00:00.000Z')
  expect(readyDate({ started_at: null, items: items(3) })).toBeNull()
  expect(readyDate({ started_at, items: items(3, null) })).toBeNull()
})

const ordered = [{ id: 'rose', product_name: 'Rose', unit: 'pcs', quantity: 60 }, { id: 'oud', product_name: 'Oud', unit: 'pcs', quantity: 10 }]
const back = (status: 'proposed' | 'open' | 'done', rose: number, oud: number) => ({ status, items: [{ sales_order_item_id: 'rose', quantity: rose }, { sales_order_item_id: 'oud', quantity: oud }] })

it('waits for the money only when official returns cover the whole order', () => {
  expect(isWaitingForRefund({ status: 'paid', items: ordered, returns: [back('done', 20, 10), back('open', 40, 0)] })).toBe(true)
  expect(isWaitingForRefund({ status: 'paid', items: ordered, returns: [back('open', 59, 10)] })).toBe(false)
  expect(isWaitingForRefund({ status: 'paid', items: ordered, returns: [back('proposed', 60, 10)] })).toBe(false)
  expect(isWaitingForRefund({ status: 'paid', items: ordered, returns: [] })).toBe(false)
})

it('does not count damaged goods, which were delivered', () => {
  expect(isWaitingForRefund({ status: 'paid', items: ordered, returns: [{ ...back('done', 60, 10), kind: 'damaged' }] })).toBe(false)
})

const running: Parameters<typeof orderStatusOf>[0] = {
  status: 'confirmed', payment_term: 'deposit', approved_at: null, change_request: null, paid_at: null, transfer_proof_url: null, transfer_reject_reason: null,
  items: ordered, returns: [], deliveries: [], bill: { remaining: 100, transferred: 0, due_now: 30 },
}

it('names where a DP or Tempo order is, up to the last payment', () => {
  const label = (order: Partial<typeof running>) => orderStatusOf({ ...running, ...order }).label
  const approved_at = '2026-12-29T10:00:00.000Z'
  expect(label({})).toBe('Menunggu Disetujui')
  expect(label({ change_request: 'DP 20%' })).toBe('Customer Minta Diubah')
  expect(label({ approved_at })).toBe('Menunggu DP')
  expect(label({ approved_at, transfer_proof_url: '/bukti.jpg' })).toBe('Menunggu Dicek')
  expect(label({ approved_at, status: 'paid' })).toBe('DP Dibayar, Dikerjakan')
  expect(label({ approved_at, status: 'paid', payment_term: 'tempo' })).toBe('Dikerjakan')
  expect(label({ approved_at, status: 'sent' })).toBe('Barang Diterima')
  expect(label({ approved_at, status: 'sent', transfer_proof_url: '/bukti.jpg' })).toBe('Menunggu Dicek')
  expect(label({ approved_at, status: 'sent', paid_at: approved_at, bill: { remaining: 0, transferred: 100, due_now: 0 } })).toBe('Selesai')
})

it('follows the goods once something was sent', () => {
  const sent = (status: 'shipping' | 'received' | 'cancelled', rose: number, oud: number, received = rose, return_order_id: string | null = null) => ({
    status, return_order_id,
    items: [{ sales_order_item_id: 'rose', quantity: rose, received_quantity: status === 'received' ? received : null }, { sales_order_item_id: 'oud', quantity: oud, received_quantity: null }],
  })
  const label = (deliveries: ReturnType<typeof sent>[], order: Partial<typeof running> = {}) => orderStatusOf({ ...running, status: 'paid', paid_at: '2026-12-29T10:00:00.000Z', payment_term: 'full', ...order, deliveries }).label
  expect(label([sent('shipping', 30, 0)])).toBe('Dikirim Sebagian')
  expect(label([sent('received', 30, 0), sent('shipping', 30, 10)])).toBe('Dalam Pengiriman')
  expect(label([sent('received', 60, 10, 50)])).toBe('Dikirim Sebagian')
  expect(label([sent('cancelled', 60, 10)])).toBe('Lunas, Dikerjakan')
  expect(label([sent('shipping', 60, 10, 60, 'return')])).toBe('Lunas, Dikerjakan')
  expect(label([sent('shipping', 60, 10)], { paid_at: null, payment_term: 'tempo' })).toBe('Dalam Pengiriman')
  expect(label([sent('received', 40, 10)], { returns: [back('proposed', 20, 0)] })).toBe('Menunggu Return')
})
