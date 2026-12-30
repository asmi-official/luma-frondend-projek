import type { ReturnDocument, ReturnOrder } from '../../api/returnOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatPacked } from '../../utils/pack'
import { countedQuantity } from '../delivery-order/deliveryProgress'
import type { StatusPillTone } from '../global/StatusPill'

/** What still has to be sent as new goods. A replacement that arrived short leaves the rest open */
export const pendingItems = ({ items, replacements }: Pick<ReturnOrder, 'items' | 'replacements'>) =>
  items.flatMap((item) => {
    const sent = replacements.flatMap(({ status, items: goods }) => goods.filter(({ sales_order_item_id }) => sales_order_item_id === item.sales_order_item_id).map((good) => countedQuantity(status, good)))
    const quantity = item.quantity - sent.reduce((sum, amount) => sum + amount, 0)
    return quantity > 0 ? [{ ...item, quantity }] : []
  })

/** Not official yet: whose turn it is */
export const PROPOSAL_STATUS = {
  customer: {
    proposed: { label: 'Menunggu Persetujuan', tone: 'amber' },
    revising: { label: 'Customer Minta Diubah', tone: 'amber' },
  },
  supplier: {
    proposed: { label: 'Menunggu Persetujuan', tone: 'amber' },
    revising: { label: 'Supplier Minta Diubah', tone: 'amber' },
  },
} satisfies Record<string, Record<'proposed' | 'revising', { label: string; tone: StatusPillTone }>>

/** An official return says what the customer still waits for */
export function returnStatusOf(order: Pick<ReturnOrder, 'status' | 'resolution' | 'items' | 'replacements'>): { label: string; tone: StatusPillTone } {
  if (order.status === 'done') return { label: 'Selesai', tone: 'green' }
  if (order.status === 'cancelled') return { label: 'Dibatalkan', tone: 'red' }
  if (order.status !== 'open') return PROPOSAL_STATUS.customer[order.status]
  if (order.resolution === 'refund') return { label: 'Resmi, Belum Dibayar', tone: 'purple' }
  return { label: pendingItems(order).length === 0 ? 'Pengganti Dikirim' : 'Resmi, Belum Diganti', tone: 'purple' }
}

/** "Parfum Rose 20 botol, Parfum Oud 5 botol" */
export const describeReturnItems = ({ items }: Pick<ReturnOrder, 'items'>) =>
  items.map(({ quantity, sales_order_item: item }) => `${item.product_name} ${formatPacked({ ...item, quantity })}`).join(', ')

type Refund = Pick<ReturnDocument, 'refund_amount' | 'offset_amount'>

/** What is really transferred, after the unpaid bill was lowered */
export const cashOf = ({ refund_amount, offset_amount }: Refund) => Number(refund_amount ?? 0) - Number(offset_amount)

/** The amount stays on one line in a narrow card */
const money = (amount: number) => formatRupiahWithPrefix(amount).replace(/\s/, '\u00a0')

export function describeResolution(order: Pick<ReturnDocument, 'resolution'> & Refund) {
  if (order.resolution === 'replacement') return 'Barang pengganti'
  const [offset, cash] = [Number(order.offset_amount), cashOf(order)]
  if (offset === 0) return `Uang kembali ${money(cash)}`
  return `Potong tagihan ${money(offset)}${cash > 0 ? `, uang kembali ${money(cash)}` : ''}`
}
