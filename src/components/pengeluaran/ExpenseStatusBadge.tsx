import type { PurchaseStatus } from '../../api/purchase'

const STATUS_STYLES: Record<PurchaseStatus, { bg: string; border: string; text: string }> = {
  Selesai: { bg: '#e7f4ec', border: '#c8e9d4', text: '#149042' },
  Draft: { bg: '#f5f6f7', border: '#d9dde2', text: '#8a929b' },
  Void: { bg: '#fdedef', border: '#f2c7ce', text: '#c83e50' },
}

export default function ExpenseStatusBadge({ status }: { status: PurchaseStatus }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.Draft

  return (
    <span
      className="rounded-xl border px-3 py-1 text-xs font-medium leading-[1.4] whitespace-nowrap"
      style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
    >
      {status}
    </span>
  )
}
