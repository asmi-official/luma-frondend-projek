import type { SalesOrder } from '../../api/salesOrder'
import { deliveryProgress, isReceivedShort } from './deliveryProgress'
import { DeliveryProgressRow } from './DeliveryProgressRow'
import { DeliverySummaryCard } from './DeliverySummaryCard'
import InfoNote from '../global/InfoNote'
import { lineName } from '../../utils/pack'
import { describeAmounts } from './handover'

type DeliverySectionProps = { order: SalesOrder; onOpenDelivery: (id: string) => void }

/** How much of a paid order is on its way or received, then each delivery, which is handled in DO & POD */
export function DeliverySection({ order, onOpenDelivery }: DeliverySectionProps) {
  // Orders closed before deliveries existed have none
  if (order.status !== 'paid' && order.deliveries.length === 0) return null

  const progress = deliveryProgress(order)
  const open = progress.filter(({ rest }) => rest > 0)
  const canShip = open.length > 0
  const left = describeAmounts(order.items.map((item) => ({ ...item, name: lineName(item, order.items) })), (id) => progress.find(({ item }) => item.id === id)!.rest)
  const hasShortage = order.status === 'paid' && order.deliveries.some((delivery) => !delivery.return_order_id && isReceivedShort(delivery))

  return (
    <>
      <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
        <h3 className="text-sm font-semibold text-[#20242d]">Pengiriman</h3>
        {order.deliveries.length === 0 && canShip && <p className="text-[13px] leading-[1.5] text-[#6a7789]">Belum ada surat jalan. Buat DO kalau barangnya sudah siap dikirim.</p>}
        {progress.map((row) => (
          <DeliveryProgressRow key={row.item.id} {...row} name={lineName(row.item, order.items)} showsStock={row === open.findLast(({ item }) => item.product_id === row.item.product_id)} />
        ))}
      </section>
      {order.deliveries.map((delivery) => (
        <DeliverySummaryCard key={delivery.id} order={order} delivery={delivery} onOpen={() => onOpenDelivery(delivery.id)} />
      ))}
      {hasShortage && left && <InfoNote title={`Sisa ${left}`}>Ada barang yang diterima kurang. Kirim sisanya dengan DO berikutnya, tanpa tagihan baru.</InfoNote>}
    </>
  )
}
