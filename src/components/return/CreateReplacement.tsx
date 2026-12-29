import { sendReplacement, type ReturnOrder } from '../../api/returnOrder'
import { DeliveryFormDrawer } from '../delivery-order/DeliveryFormDrawer'
import { describeReturnItems } from './returnStatus'

/** The delivery of the new goods: the same amounts as the damaged ones, to where those went */
export function CreateReplacement({ order, onClose }: { order: ReturnOrder; onClose: () => void }) {
  const { id, return_no, sales_order, delivery_order } = order
  return (
    <DeliveryFormDrawer
      title="Buat DO Pengganti"
      subtitle={`${return_no}, ${sales_order.buyer_name}`}
      orderId={sales_order.id}
      address={delivery_order.address}
      recipient={delivery_order.recipient_name}
      onSend={async (shipping) => {
        const { delivery_id, return_order } = await sendReplacement({ id, ...shipping })
        onClose()
        return return_order.replacements.find((delivery) => delivery.id === delivery_id)
      }}
      onClose={onClose}
    >
      <div className="w-full rounded-lg bg-[#f6f7fe] px-3 py-2.5 text-[13px] leading-[1.5] text-[#4d5057]">
        <p className="font-semibold">{describeReturnItems(order)}</p>
        <p>Jumlahnya sama dengan yang rusak dan tidak ditagih ke customer.</p>
      </div>
    </DeliveryFormDrawer>
  )
}
