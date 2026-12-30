import { useState } from 'react'
import { createDeliveryOrder } from '../../api/deliveryOrder'
import type { SalesOrder } from '../../api/salesOrder'
import { formatQuantity } from '../../utils/quantity'
import { describePacked, formatPacked, lineName, splitPacks, capitalize } from '../../utils/pack'
import FieldLabel from '../global/FieldLabel'
import InfoNote from '../global/InfoNote'
import StatusPill from '../global/StatusPill'
import { DeliveryFormDrawer } from './DeliveryFormDrawer'
import { deliveryProgress, missingStock, sendable, sendableQuantities, stockFor } from './deliveryProgress'
import { QuantityField } from './QuantityField'

type CreateDeliveryProps = { order: SalesOrder; onClose: () => void; onCreated: (deliveryId: string) => void }

/** The next delivery of an order: everything that is left and in stock, unless the team sends it in parts */
export function CreateDelivery({ order, onClose, onCreated }: CreateDeliveryProps) {
  const open = deliveryProgress(order).filter(({ rest }) => rest > 0)
  const [quantities, setQuantities] = useState(() => sendableQuantities(open))
  const lines = open.map(({ item }) => item)
  const left = open.flatMap(({ item, rest }) => (rest > quantities[item.id] ? [`${formatPacked({ ...item, quantity: rest - quantities[item.id] })} ${item.product_name}`] : []))
  const hasShort = lines.some((item) => missingStock({ stock: stockFor(item, lines, quantities) }, quantities[item.id]) > 0)
  const filled = sendableQuantities(open)
  const isLimited = open.some(({ item, rest }) => filled[item.id] < rest)
  const pack = lines.find(({ pack_unit }) => pack_unit)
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
        onCreated(delivery_id)
        return updated.deliveries.find(({ id }) => id === delivery_id)
      }}
      onClose={onClose}
    >
      <div className="flex w-full flex-col gap-4">
        <FieldLabel hint={isLimited ? 'Terisi sebanyak stok yang ada. Sisanya bisa lewat DO berikutnya.' : 'Sudah terisi semua sisanya. Kurangi kalau dikirim bertahap.'}>Jumlah yang dikirim</FieldLabel>
        {open.map(({ item, rest }) => (
          <DeliveryLine
            key={item.id}
            item={item}
            name={lineName(item, lines)}
            rest={rest}
            stock={stockFor(item, lines, quantities)}
            value={quantities[item.id]}
            onChange={(quantity) => setQuantities((current) => ({ ...current, [item.id]: quantity }))}
          />
        ))}
      </div>
      {pack && <InfoNote title={`${capitalize(pack.pack_unit!)} boleh tidak penuh`}>Isi {pack.pack_unit} dan {pack.unit} kalau mau mengirim sebagian isi {pack.pack_unit}nya.</InfoNote>}
      {left.length > 0 && <p className="w-full rounded-lg bg-[#f6f7fe] px-3 py-2.5 text-[13px] leading-[1.5] text-[#4d5057]">Sisa {left.join(', ')} tetap tercatat dan bisa dikirim dengan DO berikutnya.</p>}
    </DeliveryFormDrawer>
  )
}

type DeliveryLineProps = { item: SalesOrder['items'][number]; name: string; rest: number; /** What the other lines of this product leave in stock */ stock: number | null; value: number; onChange: (quantity: number) => void }

function DeliveryLine({ item, name, rest, stock, value, onChange }: DeliveryLineProps) {
  const { unit, pack_unit, pack_size } = item
  const isShort = stock !== null && value > stock
  const most = sendable(item, rest, stock)
  const enough = pack_unit && pack_size ? `, cukup untuk ${formatQuantity(splitPacks(stock ?? 0, pack_size).packs)} ${pack_unit}` : ''
  return (
    <QuantityField
      name={name}
      note={`Sisa ${describePacked({ ...item, quantity: rest })}${stock !== null && !isShort ? `, stok ${formatQuantity(stock)} ${unit}` : ''}`}
      label="Dikirim"
      unit={unit}
      pack_unit={pack_unit}
      pack_size={pack_size}
      max={rest}
      value={value}
      onChange={onChange}
      hasError={isShort}
      pill={isShort && <StatusPill tone="amber">Stok Kurang</StatusPill>}
    >
      {isShort && (
        <p role="alert" className="flex items-center justify-between gap-3 text-xs text-[#d32f2f]">
          Stok {formatQuantity(stock)} {unit}{enough}
          <button type="button" onClick={() => onChange(most)} className="-my-2 h-8 shrink-0 px-1 font-semibold text-[#4e5bd6]">
            Isi {formatPacked({ ...item, quantity: most })}
          </button>
        </p>
      )}
    </QuantityField>
  )
}
