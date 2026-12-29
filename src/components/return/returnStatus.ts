import type { ReturnDocument, ReturnOrder } from '../../api/returnOrder'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import type { StatusPillTone } from '../global/StatusPill'

/** The delivery of the new goods, unless it was called off */
export const activeReplacement = ({ replacements }: Pick<ReturnOrder, 'replacements'>) => replacements.find(({ status }) => status !== 'cancelled')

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
export function returnStatusOf(order: Pick<ReturnOrder, 'status' | 'resolution' | 'replacements'>): { label: string; tone: StatusPillTone } {
  if (order.status === 'done') return { label: 'Selesai', tone: 'green' }
  if (order.status === 'cancelled') return { label: 'Dibatalkan', tone: 'red' }
  if (order.status !== 'open') return PROPOSAL_STATUS.customer[order.status]
  if (order.resolution === 'refund') return { label: 'Resmi, Belum Dibayar', tone: 'purple' }
  return { label: activeReplacement(order) ? 'Pengganti Dikirim' : 'Resmi, Belum Diganti', tone: 'purple' }
}

/** "Parfum Rose 20 botol, Parfum Oud 5 botol" */
export const describeReturnItems = ({ items }: Pick<ReturnOrder, 'items'>) =>
  items.map(({ quantity, sales_order_item: { product_name, unit } }) => `${product_name} ${formatNumber(quantity)} ${unit}`).join(', ')

/** The amount stays on one line in a narrow card */
export const describeResolution = (order: Pick<ReturnDocument, 'resolution' | 'refund_amount'>) =>
  order.resolution === 'replacement' ? 'Barang pengganti' : `Uang kembali ${formatRupiahWithPrefix(Number(order.refund_amount)).replace(/\s/, '\u00a0')}`
