import type { ReturnOrder } from '../../api/returnOrder'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import type { StatusPillTone } from '../global/StatusPill'

/** The delivery of the new goods, unless it was called off */
export const activeReplacement = ({ replacements }: Pick<ReturnOrder, 'replacements'>) => replacements.find(({ status }) => status !== 'cancelled')

/** An open return says what the customer still waits for */
export function returnStatusOf(order: Pick<ReturnOrder, 'status' | 'resolution' | 'replacements'>): { label: string; tone: StatusPillTone } {
  if (order.status === 'done') return { label: 'Selesai', tone: 'green' }
  if (order.status === 'cancelled') return { label: 'Dibatalkan', tone: 'red' }
  if (order.resolution === 'refund') return { label: 'Belum Dibayar', tone: 'amber' }
  return activeReplacement(order) ? { label: 'Pengganti Dikirim', tone: 'purple' } : { label: 'Belum Diganti', tone: 'amber' }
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
