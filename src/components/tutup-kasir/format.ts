import type { StatusPillTone } from '../global/StatusPill'
import { formatRupiahWithPrefix } from '../../utils/currency'

/** "08.05", or "23 Des, 08.05" when it was not today */
export function formatShiftTime(iso: string, now = new Date()) {
  const date = new Date(iso)
  const time = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
  if (date.toDateString() === now.toDateString()) return time
  return `${date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}, ${time}`
}

/** What the counted money says about the drawer; null = the kasir is still open */
export function describeDifference(difference: number | null): { label: string; tone: StatusPillTone } {
  if (difference === null) return { label: 'Masih buka', tone: 'purple' }
  if (difference === 0) return { label: 'Pas', tone: 'green' }
  const amount = formatRupiahWithPrefix(Math.abs(difference))
  return difference < 0 ? { label: `Kurang ${amount}`, tone: 'red' } : { label: `Lebih ${amount}`, tone: 'amber' }
}
