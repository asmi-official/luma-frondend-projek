import { FileText } from 'lucide-react'
import type { SalesOrder } from '../../api/salesOrder'
import DrawerPanel from '../global/DrawerPanel'
import PanelButton from '../global/PanelButton'
import { SalesOrderPills } from '../sales-order/SalesOrderPills'
import { DeliveryCard } from './DeliveryCard'

type DeliveryDrawerProps = { order: SalesOrder; deliveryId: string; onClose: () => void; onUpdated: (order: SalesOrder) => void; onOpenOrder: () => void }

/** One delivery with its steps, up to the proof that it arrived; its Sales Order follows by itself */
export function DeliveryDrawer({ order, deliveryId, onClose, onUpdated, onOpenOrder }: DeliveryDrawerProps) {
  const delivery = order.deliveries.find(({ id }) => id === deliveryId)
  if (!delivery) return null
  return (
    <DrawerPanel open onClose={onClose} title={order.buyer_name} description={`${order.company?.company_name ?? '-'}, kirim ke ${delivery.address}`}>
      <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
        <DeliveryCard order={order} delivery={delivery} onUpdated={onUpdated} />
        <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
          <h3 className="text-sm font-semibold text-[#20242d]">Pesanan {order.so_no}</h3>
          <SalesOrderPills order={order} />
          <div className="flex">
            <PanelButton isOutlined icon={<FileText size={18} />} onClick={onOpenOrder}>
              Buka Sales Order
            </PanelButton>
          </div>
        </section>
      </div>
    </DrawerPanel>
  )
}
