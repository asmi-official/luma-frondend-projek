import { expect, it } from 'vitest'
import type { DeliveryOrder } from '../../api/deliveryOrder'
import { describeResolution, returnStatusOf } from './returnStatus'

const delivery = (status: DeliveryOrder['status']) => ({ status }) as DeliveryOrder

it('says what an open return waits for', () => {
  expect(returnStatusOf({ status: 'open', resolution: 'refund', replacements: [] }).label).toBe('Resmi, Belum Dibayar')
  expect(returnStatusOf({ status: 'open', resolution: 'replacement', replacements: [delivery('shipping'), delivery('cancelled')] }).label).toBe('Pengganti Dikirim')
})

it('needs a new delivery after the only one was called off', () => {
  expect(returnStatusOf({ status: 'open', resolution: 'replacement', replacements: [delivery('cancelled')] }).label).toBe('Resmi, Belum Diganti')
})

it('says whose turn it is before the return is official', () => {
  expect(returnStatusOf({ status: 'proposed', resolution: 'refund', replacements: [] }).label).toBe('Menunggu Persetujuan')
  expect(returnStatusOf({ status: 'revising', resolution: 'refund', replacements: [] }).label).toBe('Customer Minta Diubah')
})

it('shows the money both sides agreed on', () => {
  expect(describeResolution({ resolution: 'refund', refund_amount: '400000.00' })).toContain('400.000')
})
