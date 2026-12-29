import { expect, it } from 'vitest'
import type { PurchaseReturn } from '../../api/purchaseReturn'
import { describePurchaseResolution, purchaseReturnPath, purchaseReturnStatusOf, returnedGoods } from './purchaseReturnStatus'

const items = [{ id: 'r', purchase_order_item_id: 'a', quantity: 20, purchase_order_item: { id: 'a', name: 'Botol 30 ml', unit: 'pcs', price: 3_000 } }]
const arrived = [{ items: [{ purchase_order_item_id: 'a', quantity: 12 }] }] as PurchaseReturn['receipts']

it('says what the supplier still owes', () => {
  expect(purchaseReturnStatusOf({ status: 'open', resolution: 'refund', receipts: [] }).label).toBe('Menunggu Uang')
  expect(purchaseReturnStatusOf({ status: 'open', resolution: 'replacement', receipts: [] }).label).toBe('Menunggu Pengganti')
  expect(purchaseReturnStatusOf({ status: 'open', resolution: 'replacement', receipts: arrived }).label).toBe('Datang Sebagian')
})

it('counts the new goods that did not come yet', () => {
  expect(returnedGoods({ items, receipts: arrived })[0].rest).toBe(8)
})

it('shows what came back, and before that what the goods cost', () => {
  expect(describePurchaseResolution({ items, receipts: [], resolution: 'refund', refund_amount: null })).toContain('60.000')
  expect(describePurchaseResolution({ items, receipts: [], resolution: 'refund', refund_amount: '45000.00' })).toContain('45.000')
})

it('opens on the tab of the purchase returns', () => {
  expect(purchaseReturnPath('x')).toBe('/return?jenis=pembelian&detail=x')
})
