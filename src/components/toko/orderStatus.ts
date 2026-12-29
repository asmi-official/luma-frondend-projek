import type { ReturnKind } from '../../api/returnOrder'
import type { OrderReturn, SalesOrder, SalesOrderItem, SalesOrderStatus } from '../../api/salesOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import type { StatusPillTone } from '../global/StatusPill'

/** The same order as seen by the buyer and by the supplier */
export const ORDER_STATUS: Record<SalesOrderStatus, { label: string; tone: StatusPillTone }> = {
  waiting: { label: 'Menunggu', tone: 'amber' },
  confirmed: { label: 'Belum Dibayar', tone: 'amber' },
  paid: { label: 'Lunas, Dikerjakan', tone: 'purple' },
  sent: { label: 'Sudah Dikirim', tone: 'green' },
  rejected: { label: 'Ditolak', tone: 'red' },
  cancelled: { label: 'Dibatalkan', tone: 'red' },
}

/** A transfer proof the supplier has not answered yet */
export const isTransferToCheck = ({ status, transfer_proof_url, transfer_reject_reason }: Pick<SalesOrder, 'status' | 'transfer_proof_url' | 'transfer_reject_reason'>) =>
  status === 'confirmed' && transfer_proof_url !== null && transfer_reject_reason === null

type RefundableOrder = { status: SalesOrderStatus; items: { id: string; quantity: number }[]; returns: (Pick<OrderReturn, 'status' | 'items'> & { kind?: ReturnKind })[] }

/** Paid, but nothing of it will be delivered: only the money still has to go back */
export function isWaitingForRefund({ status, items, returns }: RefundableOrder) {
  // The customer only gets the goods that will not be delivered, so without a kind
  const official = returns.filter((row) => (row.kind ?? 'unfulfilled') === 'unfulfilled' && (row.status === 'open' || row.status === 'done')).flatMap((row) => row.items)
  return status === 'paid' && items.every(({ id, quantity }) => official.reduce((sum, row) => (row.sales_order_item_id === id ? sum + row.quantity : sum), 0) >= quantity)
}

type PaidOrder = Pick<SalesOrder, 'total'> & { transfers: { amount: string }[] }

export const transferredOf = ({ transfers }: Pick<PaidOrder, 'transfers'>) => transfers.reduce((sum, { amount }) => sum + Number(amount), 0)

/** What still has to be transferred */
export const remainingOf = (order: PaidOrder) => Math.max(0, Math.round(Number(order.total)) - transferredOf(order))

/** A bill that was paid for a part, and waits for the rest */
export const isPartlyPaid = (order: Pick<SalesOrder, 'status'> & Pick<PaidOrder, 'transfers'>) => order.status === 'confirmed' && order.transfers.length > 0

export function orderStatusOf(order: Parameters<typeof isTransferToCheck>[0] & PaidOrder & RefundableOrder): { label: string; tone: StatusPillTone } {
  if (isTransferToCheck(order)) return { label: 'Menunggu Dicek', tone: 'purple' }
  if (isWaitingForRefund(order)) return { label: 'Menunggu Uang Kembali', tone: 'amber' }
  return isPartlyPaid(order) ? { label: `Kurang ${formatRupiahWithPrefix(remainingOf(order))}`, tone: 'amber' } : ORDER_STATUS[order.status]
}

const DAY_MS = 24 * 60 * 60 * 1000

/** When everything should be ready: the slowest product, counted from the day the order was paid. Null when unknown */
export function readyDate({ paid_at, items }: { paid_at: string | null; items: Pick<SalesOrderItem, 'lead_time_days'>[] }): Date | null {
  if (!paid_at || items.some((item) => item.lead_time_days === null)) return null
  return new Date(new Date(paid_at).getTime() + Math.max(...items.map((item) => item.lead_time_days!)) * DAY_MS)
}

export const formatDay = (date: string | Date) => new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
