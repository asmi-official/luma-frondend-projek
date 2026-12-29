import type { SalesOrder } from '../../api/salesOrder'
import { formatNumber } from '../../utils/currency'
import { DeliveryCard } from './DeliveryCard'
import { deliveryProgress } from './deliveryProgress'

type DeliverySectionProps = { order: SalesOrder; onUpdated: (order: SalesOrder) => void }

/** How much of a paid order is on its way or received, then each delivery with its next step */
export function DeliverySection({ order, onUpdated }: DeliverySectionProps) {
  // Orders closed before deliveries existed have none
  if (order.status !== 'paid' && order.deliveries.length === 0) return null

  return (
    <>
      <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
        <h3 className="text-sm font-semibold text-[#20242d]">Pengiriman</h3>
        {order.deliveries.length === 0 && <p className="text-[13px] leading-[1.5] text-[#6a7789]">Belum ada surat jalan. Buat DO kalau barangnya sudah siap dikirim.</p>}
        {deliveryProgress(order.items, order.deliveries).map(({ item, shipped }) => (
          <div key={item.id} className="flex flex-col gap-1.5 text-[13px] leading-[1.5]">
            <div className="flex justify-between gap-3">
              <span className="min-w-0 font-medium break-words text-[#20242d]">{item.product_name}</span>
              <span className="shrink-0 text-[#6a7789]">
                {formatNumber(shipped)} dari {formatNumber(item.quantity)} {item.unit}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#ebedf1]">
              <div className="h-full bg-[#4e5bd6]" style={{ width: `${(shipped / item.quantity) * 100}%` }} />
            </div>
          </div>
        ))}
      </section>
      {order.deliveries.map((delivery) => (
        <DeliveryCard key={delivery.id} order={order} delivery={delivery} onUpdated={onUpdated} />
      ))}
    </>
  )
}
