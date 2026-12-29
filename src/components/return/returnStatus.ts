import type { ReturnOrder } from '../../api/returnOrder'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import { countedQuantity } from '../delivery-order/deliveryProgress'
import type { StatusPillTone } from '../global/StatusPill'

/** What still has to be sent as new goods. A replacement that arrived short leaves the rest open */
export const pendingItems = ({ items, replacements }: Pick<ReturnOrder, 'items' | 'replacements'>) =>
  items.flatMap((item) => {
    const sent = replacements.flatMap(({ status, items: goods }) => goods.filter(({ sales_order_item_id }) => sales_order_item_id === item.sales_order_item_id).map((good) => countedQuantity(status, good)))
    const quantity = item.quantity - sent.reduce((sum, amount) => sum + amount, 0)
    return quantity > 0 ? [{ ...item, quantity }] : []
  })

/** An open return says what the customer still waits for */
export function returnStatusOf(order: Pick<ReturnOrder, 'status' | 'resolution' | 'items' | 'replacements'>): { label: string; tone: StatusPillTone } {
  if (order.status === 'done') return { label: 'Selesai', tone: 'green' }
  if (order.status === 'cancelled') return { label: 'Dibatalkan', tone: 'red' }
  if (order.resolution === 'refund') return { label: 'Belum Dibayar', tone: 'amber' }
  return pendingItems(order).length === 0 ? { label: 'Pengganti Dikirim', tone: 'purple' } : { label: 'Belum Diganti', tone: 'amber' }
}

/** What the customer paid for the damaged goods, so the most that can be given back */
export const returnValue = ({ items }: Pick<ReturnOrder, 'items'>) =>
  Math.round(items.reduce((sum, { quantity, sales_order_item }) => sum + quantity * Number(sales_order_item.price), 0))

/** "Parfum Rose 20 botol, Parfum Oud 5 botol" */
export const describeReturnItems = ({ items }: Pick<ReturnOrder, 'items'>) =>
  items.map(({ quantity, sales_order_item: { product_name, unit } }) => `${product_name} ${formatNumber(quantity)} ${unit}`).join(', ')

/** The amount stays on one line in a narrow card */
export const describeResolution = (order: Pick<ReturnOrder, 'items' | 'resolution' | 'refund_amount'>) =>
  order.resolution === 'replacement' ? 'Barang pengganti' : `Uang kembali ${formatRupiahWithPrefix(Number(order.refund_amount ?? returnValue(order))).replace(/\s/, '\u00a0')}`
