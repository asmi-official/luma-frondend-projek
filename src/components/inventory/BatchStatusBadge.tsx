import type { InventoryBatch } from '../../api/inventoryBatch'

const STATUS_STYLES = {
  Baru: 'border-[#ced2ff] bg-[#f0f1fe] text-[#4e5bd6]',
  Dipakai: 'border-[#c8e9d4] bg-[#e7f4ec] text-[#149042]',
  Habis: 'border-[#f2c7ce] bg-[#fdedef] text-[#c83e50]',
}

/** Follows what is left, so it can never disagree with the stock: untouched, partly used, or used up */
function getBatchStatus({ stock, remaining_stock }: InventoryBatch): keyof typeof STATUS_STYLES {
  if (remaining_stock <= 0) return 'Habis'
  return remaining_stock < stock ? 'Dipakai' : 'Baru'
}

export default function BatchStatusBadge({ batch }: { batch: InventoryBatch }) {
  const status = getBatchStatus(batch)

  return (
    <span className={`rounded-xl border px-3 py-1 text-xs font-medium whitespace-nowrap ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  )
}
