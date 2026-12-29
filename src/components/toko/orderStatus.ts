import type { SalesOrder, SalesOrderItem, SalesOrderStatus } from '../../api/salesOrder'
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

export const orderStatusOf = (order: Parameters<typeof isTransferToCheck>[0]) =>
  isTransferToCheck(order) ? { label: 'Menunggu Dicek', tone: 'purple' as const } : ORDER_STATUS[order.status]

const DAY_MS = 24 * 60 * 60 * 1000

/** When everything should be ready: the slowest product, counted from the day the order was paid. Null when unknown */
export function readyDate({ paid_at, items }: { paid_at: string | null; items: Pick<SalesOrderItem, 'lead_time_days'>[] }): Date | null {
  if (!paid_at || items.some((item) => item.lead_time_days === null)) return null
  return new Date(new Date(paid_at).getTime() + Math.max(...items.map((item) => item.lead_time_days!)) * DAY_MS)
}

export const formatDay = (date: string | Date) => new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
