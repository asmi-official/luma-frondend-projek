import type { PurchaseReturn } from '../../api/purchaseReturn'
import { routeByLabel } from '../../lib/menuAccess'
import { DETAIL_PARAM, PURCHASE_TYPE, TAB_PARAM } from '../../lib/notificationLink'
import type { StatusPillTone } from '../global/StatusPill'
import { PROPOSAL_STATUS } from '../return/returnStatus'
import { describeGoods, restOf } from '../purchase-order/purchaseOrderStatus'

export const purchaseReturnPath = (id: string) => `${routeByLabel.Return}?${TAB_PARAM}=${PURCHASE_TYPE}&${DETAIL_PARAM}=${id}`

/** An open return says what the supplier still owes */
export function purchaseReturnStatusOf({ status, resolution, receipts }: Pick<PurchaseReturn, 'status' | 'resolution' | 'receipts'>): { label: string; tone: StatusPillTone } {
  if (status === 'done') return { label: 'Selesai', tone: 'green' }
  if (status === 'cancelled') return { label: 'Dibatalkan', tone: 'red' }
  if (status !== 'open') return PROPOSAL_STATUS.supplier[status]
  if (resolution === 'refund') return { label: 'Resmi, Menunggu Uang', tone: 'purple' }
  return { label: receipts.length > 0 ? 'Datang Sebagian' : 'Resmi, Menunggu Pengganti', tone: 'purple' }
}

/** The damaged goods, and how much of each was already replaced */
export const returnedGoods = ({ items, receipts }: Pick<PurchaseReturn, 'items' | 'receipts'>) =>
  items.map(({ purchase_order_item: { id, name, unit, pack_unit, pack_size, price }, quantity }) => {
    const received = receipts.flatMap((receipt) => receipt.items).reduce((sum, item) => (item.purchase_order_item_id === id ? sum + item.quantity : sum), 0)
    return { id, name, unit, pack_unit, pack_size, price, quantity, rest: restOf({ quantity, received }) }
  })

export const describeReturned = (order: Pick<PurchaseReturn, 'items' | 'receipts'>) => describeGoods(returnedGoods(order))
