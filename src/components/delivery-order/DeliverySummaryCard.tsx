import { Truck } from 'lucide-react'
import type { DeliveryOrder } from '../../api/deliveryOrder'
import PanelButton from '../global/PanelButton'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { deliveryStatusOf, describeDeliveryItems, type DeliverySource } from './deliveryProgress'

type DeliverySummaryCardProps = { order: DeliverySource; delivery: DeliveryOrder; onOpen: () => void }

/** A delivery inside its Sales Order. Its steps are only in DO & POD, so the arrival is confirmed in one place */
export function DeliverySummaryCard({ order, delivery, onOpen }: DeliverySummaryCardProps) {
  const { label, tone } = deliveryStatusOf(delivery)
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold break-all text-[#20242d]">{delivery.do_no}</h3>
        <StatusPill tone={tone}>{label}</StatusPill>
      </div>
      <div className="text-[13px] leading-[1.5] break-words text-[#6a7789]">
        <p>{describeDeliveryItems(delivery, order.items)}</p>
        <p>{delivery.received_at ? `POD: ${delivery.recipient_name}, ${formatDay(delivery.received_at)}` : `Dikirim ${formatDay(delivery.created_at)}`}</p>
      </div>
      <div className="flex">
        <PanelButton isOutlined icon={<Truck size={18} />} onClick={onOpen}>
          Buka di DO & POD
        </PanelButton>
      </div>
    </section>
  )
}
