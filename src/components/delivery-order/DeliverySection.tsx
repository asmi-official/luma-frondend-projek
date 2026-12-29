import type { SalesOrder } from '../../api/salesOrder'
import { DeliveryCard } from './DeliveryCard'
import { deliveryProgress, isReceivedShort } from './deliveryProgress'
import { DeliveryProgressRow } from './DeliveryProgressRow'
import InfoNote from '../global/InfoNote'
import { describeAmounts } from './handover'

type DeliverySectionProps = { order: SalesOrder; onUpdated: (order: SalesOrder) => void }

/** How much of a paid order is on its way or received, then each delivery with its next step */
export function DeliverySection({ order, onUpdated }: DeliverySectionProps) {
  // Orders closed before deliveries existed have none
  if (order.status !== 'paid' && order.deliveries.length === 0) return null

  const progress = deliveryProgress(order)
  const canShip = progress.some(({ rest }) => rest > 0)
  const left = describeAmounts(order.items.map(({ id, product_name, unit }) => ({ id, name: product_name, unit })), (id) => progress.find(({ item }) => item.id === id)!.rest)
  const hasShortage = order.status === 'paid' && order.deliveries.some((delivery) => !delivery.return_order_id && isReceivedShort(delivery))

  return (
    <>
      <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
        <h3 className="text-sm font-semibold text-[#20242d]">Pengiriman</h3>
        {order.deliveries.length === 0 && canShip && <p className="text-[13px] leading-[1.5] text-[#6a7789]">Belum ada surat jalan. Buat DO kalau barangnya sudah siap dikirim.</p>}
        {progress.map((row) => (
          <DeliveryProgressRow key={row.item.id} {...row} />
        ))}
      </section>
      {order.deliveries.map((delivery) => (
        <DeliveryCard key={delivery.id} order={order} delivery={delivery} onUpdated={onUpdated} />
      ))}
      {hasShortage && left && <InfoNote title={`Sisa ${left}`}>Ada barang yang diterima kurang. Kirim sisanya dengan DO berikutnya, tanpa tagihan baru.</InfoNote>}
    </>
  )
}
