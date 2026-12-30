import type { CustomerDelivery, DeliveryOrder } from '../../api/deliveryOrder'
import type { ReturnKind } from '../../api/returnOrder'
import type { OrderReturn, SalesOrderItem } from '../../api/salesOrder'
import { formatNumber } from '../../utils/currency'
import type { StatusPillTone } from '../global/StatusPill'
import { deliveryProgress } from './deliveryProgress'

type AnyDelivery = Pick<CustomerDelivery, 'status' | 'items'> & (Pick<DeliveryOrder, 'return_order_id'> | Pick<CustomerDelivery, 'is_replacement'>)

export type ShippingSource = {
  items: Pick<SalesOrderItem, 'id' | 'product_name' | 'unit' | 'pack_unit' | 'pack_size' | 'quantity'>[]
  deliveries: AnyDelivery[]
  /** The customer only gets the goods that will not be delivered, so without a kind */
  returns: (Pick<OrderReturn, 'status' | 'items'> & { kind?: ReturnKind })[]
}

const replacementId = (delivery: AnyDelivery) => ('return_order_id' in delivery ? delivery.return_order_id : delivery.is_replacement ? 'return' : null)

/** Where the goods of a running order are. Null while nothing was sent, also when every delivery was cancelled */
export function shippingStateOf({ items, deliveries, returns }: ShippingSource): { label: string; tone: StatusPillTone } | null {
  const progress = deliveryProgress({
    items,
    deliveries: deliveries.map((delivery) => ({ ...delivery, return_order_id: replacementId(delivery) })) as Pick<DeliveryOrder, 'status' | 'items' | 'return_order_id'>[],
    returns: returns.map((row) => ({ ...row, kind: row.kind ?? 'unfulfilled' })),
  })
  if (progress.every(({ shipped }) => shipped === 0)) return null
  if (progress.some(({ rest }) => rest > 0)) return { label: 'Dikirim Sebagian', tone: 'teal' }
  const isOnTheWay = deliveries.some((delivery) => !replacementId(delivery) && (delivery.status === 'shipping' || delivery.status === 'checking'))
  // Everything that could be sent was received; what is left waits for its return
  return isOnTheWay ? { label: 'Dalam Pengiriman', tone: 'teal' } : { label: 'Menunggu Return', tone: 'amber' }
}

/** "300 dari 500 pcs". Null when nothing was sent; amounts in different units cannot be added up */
export function shippedAmount(order: ShippingSource): string | null {
  if (!shippingStateOf(order)) return null
  const progress = deliveryProgress(order as Parameters<typeof deliveryProgress>[0])
  const units = new Set(order.items.map(({ unit }) => unit))
  const sum = (pick: (row: (typeof progress)[number]) => number) => formatNumber(progress.reduce((total, row) => total + pick(row), 0))
  if (units.size === 1) return `${sum(({ shipped }) => shipped)} dari ${sum(({ item }) => item.quantity)} ${[...units][0]}`
  return `${progress.filter(({ rest }) => rest <= 0).length} dari ${progress.length} produk lengkap`
}
