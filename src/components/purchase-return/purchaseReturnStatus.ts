import type { PurchaseReturn } from '../../api/purchaseReturn'
import { routeByLabel } from '../../lib/menuAccess'
import { DETAIL_PARAM } from '../../lib/notificationLink'
import { formatRupiahWithPrefix } from '../../utils/currency'
import type { StatusPillTone } from '../global/StatusPill'
import { describeGoods, restOf } from '../purchase-order/purchaseOrderStatus'

/** Address parameter that opens the tab of the purchase returns */
export const RETURN_TYPE_PARAM = 'jenis'
export const PURCHASE_TYPE = 'pembelian'

export const purchaseReturnPath = (id: string) => `${routeByLabel.Return}?${RETURN_TYPE_PARAM}=${PURCHASE_TYPE}&${DETAIL_PARAM}=${id}`

/** An open return says what the supplier still owes */
export function purchaseReturnStatusOf({ status, resolution, receipts }: Pick<PurchaseReturn, 'status' | 'resolution' | 'receipts'>): { label: string; tone: StatusPillTone } {
  if (status === 'done') return { label: 'Selesai', tone: 'green' }
  if (status === 'cancelled') return { label: 'Dibatalkan', tone: 'red' }
  if (resolution === 'refund') return { label: 'Menunggu Uang', tone: 'amber' }
  return receipts.length > 0 ? { label: 'Datang Sebagian', tone: 'purple' } : { label: 'Menunggu Pengganti', tone: 'amber' }
}

/** The damaged goods, and how much of each was already replaced */
export const returnedGoods = ({ items, receipts }: Pick<PurchaseReturn, 'items' | 'receipts'>) =>
  items.map(({ purchase_order_item: { id, name, unit, price }, quantity }) => {
    const received = receipts.flatMap((receipt) => receipt.items).reduce((sum, item) => (item.purchase_order_item_id === id ? sum + item.quantity : sum), 0)
    return { id, name, unit, price, quantity, rest: restOf({ quantity, received }) }
  })

export const describeReturned = (order: Pick<PurchaseReturn, 'items' | 'receipts'>) => describeGoods(returnedGoods(order))

/** The amount stays on one line in a narrow card */
export function describePurchaseResolution(order: Pick<PurchaseReturn, 'items' | 'receipts' | 'resolution' | 'refund_amount'>) {
  if (order.resolution === 'replacement') return 'Barang pengganti'
  const value = returnedGoods(order).reduce((sum, { quantity, price }) => sum + quantity * price, 0)
  return `Uang kembali ${formatRupiahWithPrefix(Math.round(Number(order.refund_amount ?? value))).replace(/\s/, '\u00a0')}`
}
