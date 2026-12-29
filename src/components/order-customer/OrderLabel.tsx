import type { Transaction } from '../../pages/riwayat-transaksi/types'
import { orderNumber } from '../../lib/invoiceMessage'
import StatusPill from '../global/StatusPill'

/** Bulk orders keep their own number, which the buyer also sees; QR orders use the short one called out at the counter */
export const customerOrderNumber = ({ number, salesOrder }: Pick<Transaction, 'number' | 'salesOrder'>) =>
  salesOrder?.number ?? orderNumber(number)

/** Tells a bulk order (SO) from a retail order that came from the QR menu */
export function OrderLabel({ order }: { order: Pick<Transaction, 'salesOrder'> }) {
  return order.salesOrder ? <StatusPill tone="purple">SO</StatusPill> : <StatusPill tone="teal">QR</StatusPill>
}
