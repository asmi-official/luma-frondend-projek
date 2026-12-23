import type { InventoryBatch } from '../../api/inventoryBatch'
import { formatQuantity } from '../../utils/quantity'

/** The products that use a purchase, each with how much it takes */
export default function BatchProductChips({ items }: { items: InventoryBatch['items'] }) {
  if (items.length === 0) return <span className="text-[#8f99a7]">Belum dihubungkan</span>

  return (
    <span className="flex min-w-0 flex-wrap gap-1.5">
      {items.map((item) => (
        <span key={item.id} className="rounded-full bg-[#f0f1fe] px-2.5 py-1 text-xs font-normal text-[#4d5057]">
          {item.product.name}{' '}
          <span className="font-semibold text-[#3e49ab]">
            {formatQuantity(item.quantity)} {item.unit?.value_param}
          </span>
        </span>
      ))}
    </span>
  )
}
