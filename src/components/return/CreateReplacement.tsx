import { sendReplacement, type ReturnOrder } from '../../api/returnOrder'
import { formatNumber } from '../../utils/currency'
import { formatPacked, lineName } from '../../utils/pack'
import { DeliveryFormDrawer } from '../delivery-order/DeliveryFormDrawer'
import { missingStock, stockFor } from '../delivery-order/deliveryProgress'
import InfoNote from '../global/InfoNote'
import StatusPill from '../global/StatusPill'
import { pendingItems } from './returnStatus'

/** The delivery of the new goods: as many as the customer still waits for, to where the damaged ones went */
export function CreateReplacement({ order, onClose }: { order: ReturnOrder; onClose: () => void }) {
  const { id, return_no, sales_order, delivery_order } = order
  const items = pendingItems(order)
  const lines = items.map(({ id, stock, made_to_order, sales_order_item }) => ({ ...sales_order_item, id, stock, made_to_order }))
  const quantities = Object.fromEntries(items.map((item) => [item.id, item.quantity]))
  const missingOf = (id: string) => missingStock({ stock: stockFor(lines.find((line) => line.id === id)!, lines, quantities) }, quantities[id])
  return (
    <DeliveryFormDrawer
      title="Buat DO Pengganti"
      subtitle={`${return_no}, ${sales_order.buyer_name}`}
      orderId={sales_order.id}
      address={delivery_order?.address ?? ''}
      recipient={delivery_order?.recipient_name ?? ''}
      findProblem={() => (items.some((item) => missingOf(item.id) > 0) ? 'Stoknya belum cukup untuk barang pengganti ini.' : null)}
      onSend={async (shipping) => {
        const { delivery_id, return_order } = await sendReplacement({ id, ...shipping })
        onClose()
        return return_order.replacements.find((delivery) => delivery.id === delivery_id)
      }}
      onClose={onClose}
    >
      <div className="flex w-full flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
        {items.map(({ id: itemId, quantity, stock, sales_order_item: item }) => {
          const missing = missingOf(itemId)
          return (
            <div key={itemId} className="flex items-center justify-between gap-3">
              <div className="min-w-0 text-[#6a7789]">
                <p className="font-medium break-words text-[#20242d]">{lineName(item, lines)}</p>
                Pengganti {formatPacked({ ...item, quantity })}
                {stock !== null && `, stok ${formatNumber(stock)} ${item.unit}`}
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
