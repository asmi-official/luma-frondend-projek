import type { PurchaseStatus } from '../../api/purchase'
import StatusPill, { type StatusPillTone } from '../global/StatusPill'

const STATUS_TONES: Record<PurchaseStatus, StatusPillTone> = {
  Selesai: 'green',
  Draft: 'gray',
  Void: 'red',
}

export default function ExpenseStatusBadge({ status }: { status: PurchaseStatus }) {
  return <StatusPill tone={STATUS_TONES[status] ?? 'gray'}>{status}</StatusPill>
}
