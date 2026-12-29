import { expect, it } from 'vitest'
import type { DeliveryOrder } from '../../api/deliveryOrder'
import type { ReturnOrder } from '../../api/returnOrder'
import { describeResolution, pendingItems, returnStatusOf } from './returnStatus'

const delivery = (status: DeliveryOrder['status'], received_quantity: number | null = null) =>
  ({ status, items: [{ sales_order_item_id: 'rose', quantity: 10, received_quantity }] }) as DeliveryOrder
const damaged = [{ sales_order_item_id: 'rose', quantity: 10 }] as ReturnOrder['items']

it('says what an open return waits for', () => {
  expect(returnStatusOf({ status: 'open', resolution: 'refund', items: damaged, replacements: [] }).label).toBe('Resmi, Belum Dibayar')
  expect(returnStatusOf({ status: 'open', resolution: 'replacement', items: damaged, replacements: [delivery('shipping'), delivery('cancelled')] }).label).toBe('Pengganti Dikirim')
})

it('needs a new delivery after the only one was called off', () => {
  expect(returnStatusOf({ status: 'open', resolution: 'replacement', items: damaged, replacements: [delivery('cancelled')] }).label).toBe('Resmi, Belum Diganti')
})

it('keeps the rest open when new goods arrived short', () => {
  expect(pendingItems({ items: damaged, replacements: [delivery('received', 7)] })).toMatchObject([{ quantity: 3 }])
  expect(pendingItems({ items: damaged, replacements: [delivery('received', 10)] })).toEqual([])
})

it('says whose turn it is before the return is official', () => {
  expect(returnStatusOf({ status: 'proposed', resolution: 'refund', items: damaged, replacements: [] }).label).toBe('Menunggu Persetujuan')
  expect(returnStatusOf({ status: 'revising', resolution: 'refund', items: damaged, replacements: [] }).label).toBe('Customer Minta Diubah')
})

it('shows the money both sides agreed on', () => {
  expect(describeResolution({ resolution: 'refund', refund_amount: '400000.00', offset_amount: '0.00' })).toBe('Uang kembali Rp\u00a0400.000')
  expect(describeResolution({ resolution: 'refund', refund_amount: '400000.00', offset_amount: '400000.00' })).toBe('Potong tagihan Rp\u00a0400.000')
  expect(describeResolution({ resolution: 'refund', refund_amount: '400000.00', offset_amount: '150000.00' })).toBe('Potong tagihan Rp\u00a0150.000, uang kembali Rp\u00a0250.000')
})
