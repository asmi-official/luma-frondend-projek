import type { StatusDocument } from '../../api/inventory'

const STATUS_STYLES: Record<StatusDocument, { bg: string; border: string; text: string }> = {
  Draft: { bg: '#fff8e6', border: '#f0dfa8', text: '#a67c00' },
  Selesai: { bg: '#e7f4ec', border: '#c8e9d4', text: '#149042' },
}

type InventoryStatusBadgeProps = {
  status: StatusDocument
}

/** Badge for inventories.status_document */
export default function InventoryStatusBadge({ status }: InventoryStatusBadgeProps) {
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
