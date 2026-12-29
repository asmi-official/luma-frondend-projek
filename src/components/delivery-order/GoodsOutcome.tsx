import type { DeliveryOrder } from '../../api/deliveryOrder'
import { isReceivedShort, type DeliverySource } from './deliveryProgress'
import { describeAmounts, lostOf, sentLines } from './handover'

/** What came back and what was lost, for a delivery that did not arrive in full */
export function GoodsOutcome({ order, delivery }: { order: DeliverySource; delivery: DeliveryOrder }) {
  if (delivery.status !== 'cancelled' && !isReceivedShort(delivery)) return null
  // Not asked yet when older deliveries were cancelled
  if (delivery.items.some(({ returned_quantity }) => returned_quantity === null)) return null

  const lines = sentLines(delivery, order).filter(({ hasStock }) => hasStock || delivery.status === 'received')
  const outcomeOf = (id: string) => {
    const item = delivery.items.find(({ sales_order_item_id }) => sales_order_item_id === id)!
    return { received: item.received_quantity ?? 0, returned: item.returned_quantity ?? 0 }
  }
  const returned = describeAmounts(lines, (id) => outcomeOf(id).returned)
  const lost = describeAmounts(lines, (id) => lostOf(lines.find((line) => line.id === id)!, outcomeOf(id)))

  return (
    <div className="text-[13px] leading-[1.5] break-words text-[#4d5057]">
      {returned && <p>Kembali ke stok: {returned}</p>}
      {lost && <p className="text-[#b5650a]">Hilang atau rusak: {lost}</p>}
    </div>
  )
}
