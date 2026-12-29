import { useState } from 'react'
import { createDeliveryOrder } from '../../api/deliveryOrder'
import type { SalesOrder } from '../../api/salesOrder'
import { formatNumber } from '../../utils/currency'
import FieldLabel from '../global/FieldLabel'
import { DeliveryFormDrawer } from './DeliveryFormDrawer'
import { deliveryProgress, missingStock } from './deliveryProgress'
import { QuantityField } from './QuantityField'

type CreateDeliveryProps = { order: SalesOrder; onClose: () => void; onCreated: (order: SalesOrder) => void }

/** The next delivery of an order: everything that is left and in stock, unless the team sends it in parts */
export function CreateDelivery({ order, onClose, onCreated }: CreateDeliveryProps) {
  const open = deliveryProgress(order.items, order.deliveries).filter(({ rest }) => rest > 0)
  const [quantities, setQuantities] = useState<Record<string, number>>(() => Object.fromEntries(open.map(({ item, rest }) => [item.id, Math.min(rest, item.stock ?? rest)])))
  const left = open.flatMap(({ item, rest }) => (rest > quantities[item.id] ? [`${formatNumber(rest - quantities[item.id])} ${item.unit} ${item.product_name}`] : []))
  const hasShort = open.some(({ item }) => missingStock(item, quantities[item.id]) > 0)
  const isLimited = open.some(({ item, rest }) => missingStock(item, rest) > 0)
  const items = open.map(({ item }) => ({ item_id: item.id, quantity: quantities[item.id] })).filter(({ quantity }) => quantity > 0)

  return (
    <DeliveryFormDrawer
      title="Buat DO"
      subtitle={`${order.so_no}, ${order.buyer_name}`}
      orderId={order.id}
      address={order.address ?? ''}
      recipient={order.contact_name}
      findProblem={() => {
        if (items.length === 0) return 'Isi jumlah yang dikirim minimal untuk 1 produk'
        return hasShort ? 'Jumlahnya melebihi stok. Kurangi dulu, sisanya dikirim dengan DO berikutnya.' : null
      }}
      onSend={async (shipping) => {
        const { delivery_id, order: updated } = await createDeliveryOrder({ ...shipping, orderId: order.id, items })
        onCreated(updated)
        return updated.deliveries.find(({ id }) => id === delivery_id)
      }}
      onClose={onClose}
    >
      <div className="flex w-full flex-col gap-4">
        <FieldLabel hint={isLimited ? 'Terisi sebanyak stok yang ada. Sisanya bisa lewat DO berikutnya.' : 'Sudah terisi semua sisanya. Kurangi kalau dikirim bertahap.'}>Jumlah yang dikirim</FieldLabel>
        {open.map(({ item, rest }) => (
          <QuantityField key={item.id} name={item.product_name} unit={item.unit} rest={rest} stock={item.stock} value={quantities[item.id]} onChange={(quantity) => setQuantities((current) => ({ ...current, [item.id]: quantity }))} />
        ))}
      </div>
      {left.length > 0 && <p className="w-full rounded-lg bg-[#f6f7fe] px-3 py-2.5 text-[13px] leading-[1.5] text-[#4d5057]">Sisa {left.join(', ')} tetap tercatat dan bisa dikirim dengan DO berikutnya.</p>}
    </DeliveryFormDrawer>
  )
}
