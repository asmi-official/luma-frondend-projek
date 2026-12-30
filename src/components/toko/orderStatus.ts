import type { ReturnKind } from '../../api/returnOrder'
import type { OrderReturn, SalesOrder, SalesOrderItem, SalesOrderStatus } from '../../api/salesOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { shippingStateOf, type ShippingSource } from '../delivery-order/shippingState'
import type { StatusPillTone } from '../global/StatusPill'

/** The same order as seen by the buyer and by the supplier */
export const ORDER_STATUS: Record<SalesOrderStatus, { label: string; tone: StatusPillTone }> = {
  waiting: { label: 'Menunggu', tone: 'amber' },
  confirmed: { label: 'Belum Dibayar', tone: 'amber' },
  paid: { label: 'Lunas, Dikerjakan', tone: 'purple' },
  sent: { label: 'Selesai', tone: 'green' },
  rejected: { label: 'Ditolak', tone: 'red' },
  cancelled: { label: 'Dibatalkan', tone: 'red' },
}

type BillState = { status: SalesOrderStatus; bill: Pick<SalesOrder['bill'], 'remaining'> }

/** Something can still be paid, also while the goods are being made or were received already */
export const isBillOpen = ({ status, bill }: BillState) => (status === 'confirmed' || status === 'paid' || status === 'sent') && bill.remaining > 0

type TermsState = Pick<SalesOrder, 'status' | 'payment_term' | 'approved_at'>

/** DP and Tempo only count once the customer agreed */
export const isWaitingForApproval = ({ status, payment_term, approved_at }: TermsState) => status === 'confirmed' && payment_term !== 'full' && !approved_at

/** All goods were received, but not all of the money */
export const isReceivedUnpaid = (order: BillState) => order.status === 'sent' && isBillOpen(order)

/** A transfer proof the supplier has not answered yet */
export const isTransferToCheck = (order: Pick<SalesOrder, 'transfer_proof_url' | 'transfer_reject_reason'> & BillState) =>
  isBillOpen(order) && order.transfer_proof_url !== null && order.transfer_reject_reason === null

type RefundableOrder = { status: SalesOrderStatus; items: { id: string; quantity: number }[]; returns: (Pick<OrderReturn, 'status' | 'items'> & { kind?: ReturnKind })[] }

/** Paid, but nothing of it will be delivered: only the money still has to go back */
export function isWaitingForRefund({ status, items, returns }: RefundableOrder) {
  // The customer only gets the goods that will not be delivered, so without a kind
  const official = returns.filter((row) => (row.kind ?? 'unfulfilled') === 'unfulfilled' && (row.status === 'open' || row.status === 'done')).flatMap((row) => row.items)
  return status === 'paid' && items.every(({ id, quantity }) => official.reduce((sum, row) => (row.sales_order_item_id === id ? sum + row.quantity : sum), 0) >= quantity)
}

/** Money came in, but not enough to start the work */
export const isPartlyPaid = ({ status, bill }: { status: SalesOrderStatus; bill: Pick<SalesOrder['bill'], 'transferred'> }) => status === 'confirmed' && bill.transferred > 0

type OrderState = TermsState & RefundableOrder & ShippingSource & Pick<SalesOrder, 'transfer_proof_url' | 'transfer_reject_reason' | 'paid_at' | 'change_request'> & { bill: Pick<SalesOrder['bill'], 'remaining' | 'transferred' | 'due_now'> }

export function orderStatusOf(order: OrderState): { label: string; tone: StatusPillTone } {
  if (isTransferToCheck(order)) return { label: 'Menunggu Dicek', tone: 'purple' }
  if (order.paid_at && isWaitingForRefund(order)) return { label: 'Menunggu Uang Kembali', tone: 'amber' }
  if (isWaitingForApproval(order)) return order.change_request ? { label: 'Customer Minta Diubah', tone: 'red' } : { label: 'Menunggu Disetujui', tone: 'amber' }
  if (isPartlyPaid(order)) return { label: `Kurang ${formatRupiahWithPrefix(order.bill.due_now)}`, tone: 'amber' }
  if (order.status === 'confirmed' && order.payment_term === 'deposit') return { label: 'Menunggu DP', tone: 'amber' }
  const shipping = order.status === 'paid' ? shippingStateOf(order) : null
  if (shipping) return shipping
  if (order.status === 'paid' && !order.paid_at) return { label: order.payment_term === 'deposit' ? 'DP Dibayar, Dikerjakan' : 'Dikerjakan', tone: 'purple' }
  if (isReceivedUnpaid(order)) return { label: 'Barang Diterima', tone: 'green' }
  return ORDER_STATUS[order.status]
}

const DAY_MS = 24 * 60 * 60 * 1000

/** When everything should be ready: the slowest product, counted from the day the work could begin. Null when unknown */
export function readyDate({ started_at, items }: { started_at: string | null; items: Pick<SalesOrderItem, 'lead_time_days'>[] }): Date | null {
  if (!started_at || items.some((item) => item.lead_time_days === null)) return null
  return new Date(new Date(started_at).getTime() + Math.max(...items.map((item) => item.lead_time_days!)) * DAY_MS)
}

export const formatDay = (date: string | Date) => new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
