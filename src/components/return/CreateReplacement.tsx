import { sendReplacement, type ReturnOrder } from '../../api/returnOrder'
import { formatNumber } from '../../utils/currency'
import { DeliveryFormDrawer } from '../delivery-order/DeliveryFormDrawer'
import { missingStock } from '../delivery-order/deliveryProgress'
import InfoNote from '../global/InfoNote'
import StatusPill from '../global/StatusPill'
import { pendingItems } from './returnStatus'

/** The delivery of the new goods: as many as the customer still waits for, to where the damaged ones went */
export function CreateReplacement({ order, onClose }: { order: ReturnOrder; onClose: () => void }) {
  const { id, return_no, sales_order, delivery_order } = order
  const items = pendingItems(order)
  return (
    <DeliveryFormDrawer
      title="Buat DO Pengganti"
      subtitle={`${return_no}, ${sales_order.buyer_name}`}
      orderId={sales_order.id}
      address={delivery_order?.address ?? ''}
      recipient={delivery_order?.recipient_name ?? ''}
      findProblem={() => (items.some((item) => missingStock(item, item.quantity) > 0) ? 'Stoknya belum cukup untuk barang pengganti ini.' : null)}
      onSend={async (shipping) => {
        const { delivery_id, return_order } = await sendReplacement({ id, ...shipping })
        onClose()
        return return_order.replacements.find((delivery) => delivery.id === delivery_id)
      }}
      onClose={onClose}
    >
      <div className="flex w-full flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
        {items.map(({ id: itemId, quantity, stock, sales_order_item: { product_name, unit } }) => {
          const missing = missingStock({ stock }, quantity)
          return (
            <div key={itemId} className="flex items-center justify-between gap-3">
              <div className="min-w-0 text-[#6a7789]">
                <p className="font-medium break-words text-[#20242d]">{product_name}</p>
                Pengganti {formatNumber(quantity)} {unit}
                {stock !== null && `, stok ${formatNumber(stock)}`}
              </div>
              {stock !== null && <StatusPill tone={missing > 0 ? 'amber' : 'green'}>{missing > 0 ? `Kurang ${formatNumber(missing)}` : 'Siap Kirim'}</StatusPill>}
            </div>
          )
        })}
      </div>
      <InfoNote title="Stok berkurang sebanyak penggantinya">Tidak ditagih ke customer. Barang rusak yang kembali tidak ditambahkan ke stok, karena tidak bisa dijual lagi.</InfoNote>
    </DeliveryFormDrawer>
  )
}
