import { useQuery, useQueryClient } from '@tanstack/react-query'
import { FileText } from 'lucide-react'
import { salesOrderDetailOptions, type SalesOrder } from '../../api/salesOrder'
import DrawerPanel from '../global/DrawerPanel'
import PanelButton from '../global/PanelButton'
import { SalesOrderPills } from '../sales-order/SalesOrderPills'
import { DeliveryCard } from './DeliveryCard'

/** Which delivery is open; its steps answer with the whole order */
export type OpenDelivery = { orderId: string; deliveryId: string }

type DeliveryDrawerProps = OpenDelivery & { onClose: () => void; onOpenOrder: (order: SalesOrder) => void }

/** One delivery with its steps, up to the proof that it arrived; its Sales Order follows by itself */
export function DeliveryDrawer({ orderId, deliveryId, onClose, onOpenOrder }: DeliveryDrawerProps) {
  const queryClient = useQueryClient()
  const { data: order, isFetching } = useQuery(salesOrderDetailOptions(orderId))
  const delivery = order?.deliveries.find(({ id }) => id === deliveryId)

  if (!order || !delivery) {
    // A delivery made just now is not in the order kept from before, so wait for the new one
    const isMissing = !isFetching
    return (
      <DrawerPanel open onClose={onClose} title="DO">
        <p className={`px-4 py-14 text-center text-sm ${isMissing ? 'text-[#d1293d]' : 'text-[#6a7789]'}`}>{isMissing ? 'DO gagal dimuat. Tutup lalu coba lagi.' : 'Memuat DO...'}</p>
      </DrawerPanel>
    )
  }

  return (
    <DrawerPanel open onClose={onClose} title={order.buyer_name} description={`${order.company?.company_name ?? '-'}, kirim ke ${delivery.address}`}>
      <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
        <DeliveryCard order={order} delivery={delivery} onUpdated={(updated) => queryClient.setQueryData(salesOrderDetailOptions(orderId).queryKey, updated)} />
        <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
          <h3 className="text-sm font-semibold break-all text-[#20242d]">Pesanan {order.so_no}</h3>
          <SalesOrderPills order={order} />
          <div className="flex">
            <PanelButton isOutlined icon={<FileText size={18} />} onClick={() => onOpenOrder(order)}>
              Buka Sales Order
            </PanelButton>
          </div>
        </section>
      </div>
    </DrawerPanel>
  )
}
