import type { SalesOrder, SalesOrderStatus } from '../../api/salesOrder'
import type { StatusPillTone } from '../global/StatusPill'

/** The same order as seen by the buyer and by the supplier */
export const ORDER_STATUS: Record<SalesOrderStatus, { label: string; tone: StatusPillTone }> = {
  waiting: { label: 'Menunggu', tone: 'amber' },
  confirmed: { label: 'Diterima', tone: 'green' },
  rejected: { label: 'Ditolak', tone: 'red' },
}

const DAY_MS = 24 * 60 * 60 * 1000

/** When everything should be ready: the slowest product, counted from the day the supplier accepted. Null when unknown */
export function readyDate({ confirmed_at, items }: Pick<SalesOrder, 'confirmed_at' | 'items'>): Date | null {
  if (!confirmed_at || items.some((item) => item.lead_time_days === null)) return null
  return new Date(new Date(confirmed_at).getTime() + Math.max(...items.map((item) => item.lead_time_days!)) * DAY_MS)
}

export const formatDay = (date: string | Date) => new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
