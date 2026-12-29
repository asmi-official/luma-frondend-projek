import type { CustomerDelivery, DeliveryOrder } from '../../api/deliveryOrder'
import type { SalesOrder, SalesOrderItem } from '../../api/salesOrder'
import type { StatusPillTone } from '../global/StatusPill'
import { formatNumber } from '../../utils/currency'

export const DELIVERY_STATUS: Record<CustomerDelivery['status'], { label: string; tone: StatusPillTone }> = {
  shipping: { label: 'Dalam Pengiriman', tone: 'amber' },
  checking: { label: 'Menunggu Dicek', tone: 'purple' },
  received: { label: 'Selesai', tone: 'green' },
  cancelled: { label: 'Dibatalkan', tone: 'red' },
}

type OrderedItem = Pick<SalesOrderItem, 'id' | 'product_name' | 'unit' | 'quantity'>

/** What the cards of a delivery need of its order, so a return can show them too */
export type DeliverySource = Pick<SalesOrder, 'id' | 'so_no'> & { items: OrderedItem[] }

/** Per product how much is on a delivery note and how much is left; a cancelled delivery does not count,
 * and neither does the replacement of a return */
export function deliveryProgress<T extends OrderedItem>(items: T[], deliveries: Pick<DeliveryOrder, 'status' | 'items' | 'return_order_id'>[]) {
  const shipped = new Map<string, number>()
  for (const { sales_order_item_id, quantity } of deliveries.filter(({ status, return_order_id }) => status !== 'cancelled' && !return_order_id).flatMap((delivery) => delivery.items)) {
    shipped.set(sales_order_item_id, (shipped.get(sales_order_item_id) ?? 0) + quantity)
  }
  return items.map((item) => ({ item, shipped: shipped.get(item.id) ?? 0, rest: item.quantity - (shipped.get(item.id) ?? 0) }))
}

/** "Parfum Rose 300 botol, Parfum Oud 300 botol" */
export const describeDeliveryItems = (delivery: Pick<CustomerDelivery, 'items'>, items: OrderedItem[]) =>
  items
    .flatMap(({ id, product_name, unit }) => {
      const sent = delivery.items.find(({ sales_order_item_id }) => sales_order_item_id === id)
      return sent ? [`${product_name} ${formatNumber(sent.quantity)} ${unit}`] : []
    })
    .join(', ')
