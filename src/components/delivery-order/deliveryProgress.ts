import type { CustomerDelivery, DeliveryOrder } from '../../api/deliveryOrder'
import type { AvailableStock, OrderReturn, SalesOrder, SalesOrderItem, SharedStock } from '../../api/salesOrder'
import type { StatusPillTone } from '../global/StatusPill'
import { formatNumber } from '../../utils/currency'
import type { StockChange } from '../global/StockChanges'

export const DELIVERY_STATUS: Record<CustomerDelivery['status'], { label: string; tone: StatusPillTone }> = {
  shipping: { label: 'Dalam Pengiriman', tone: 'amber' },
  checking: { label: 'Menunggu Dicek', tone: 'purple' },
  received: { label: 'Selesai', tone: 'green' },
  cancelled: { label: 'Dibatalkan', tone: 'red' },
}

type OrderedItem = Pick<SalesOrderItem, 'id' | 'product_name' | 'unit' | 'quantity'>

/** What the cards of a delivery need of its order, so a return can show them too */
export type DeliverySource = Pick<SalesOrder, 'id' | 'so_no'> & { items: (OrderedItem & AvailableStock)[] }

type ProgressSource<T> = { items: T[]; deliveries: Pick<DeliveryOrder, 'status' | 'items' | 'return_order_id'>[]; returns: Pick<OrderReturn, 'kind' | 'status' | 'items'>[] }

/** The goods that will not be delivered. They are held back from the moment the return is proposed */
export const unfulfilledReturns = <T extends Pick<OrderReturn, 'kind' | 'status'>>(returns: T[]) => returns.filter(({ kind, status }) => kind === 'unfulfilled' && status !== 'cancelled')

/** Per product how much is on a delivery note, how much goes back as money, and how much is left; a cancelled
 * delivery does not count, and neither does the replacement of a return */
export function deliveryProgress<T extends OrderedItem>({ items, deliveries, returns }: ProgressSource<T>) {
  const shipped = new Map<string, number>()
  for (const { sales_order_item_id, quantity } of deliveries.filter(({ status, return_order_id }) => status !== 'cancelled' && !return_order_id).flatMap((delivery) => delivery.items)) {
    shipped.set(sales_order_item_id, (shipped.get(sales_order_item_id) ?? 0) + quantity)
  }
  const held = unfulfilledReturns(returns).flatMap((row) => row.items)
  return items.map((item) => {
    const returned = held.reduce((sum, { sales_order_item_id, quantity }) => (sales_order_item_id === item.id ? sum + quantity : sum), 0)
    const sent = shipped.get(item.id) ?? 0
    return { item, shipped: sent, returned, rest: item.quantity - sent - returned }
  })
}

/** How many of the rest cannot be sent yet. A deleted product has no stock to check */
export const missingStock = ({ stock }: Pick<AvailableStock, 'stock'>, rest: number) => (stock === null ? 0 : Math.max(0, rest - stock))

/** What is short for all paid orders together, and what of it still has to be produced */
export function sharedShortage({ stock, outstanding, in_production }: Pick<SharedStock, 'stock' | 'outstanding' | 'in_production'>) {
  const short = missingStock({ stock }, outstanding)
  return { short, toProduce: Math.max(0, short - in_production) }
}

/** Whether a paid order still waits for a product that is short */
export const isShortOfStock = (order: Pick<SalesOrder, 'status' | 'items' | 'deliveries' | 'returns'>) =>
  order.status === 'paid' && deliveryProgress(order).some(({ item, rest }) => rest > 0 && sharedShortage(item).short > 0)

/** The stock before and after a delivery, for the products that have a stock of their own */
export const stockTaken = ({ items: sent }: Pick<DeliveryOrder, 'items'>, items: OrderedItem[]): StockChange[] =>
  items.flatMap(({ id, product_name }) => {
    const taken = sent.find(({ sales_order_item_id }) => sales_order_item_id === id)
    return taken && taken.stock_before !== null ? [{ name: product_name, from: taken.stock_before, to: taken.stock_before - taken.quantity }] : []
  })

/** What the stock becomes when the delivery is called off, counted from the stock of now */
export const stockReturned = ({ items: sent }: Pick<DeliveryOrder, 'items'>, items: (OrderedItem & AvailableStock)[]): StockChange[] =>
  items.flatMap(({ id, product_name, stock }) => {
    const taken = sent.find(({ sales_order_item_id }) => sales_order_item_id === id)
    return taken && taken.stock_before !== null && stock !== null ? [{ name: product_name, from: stock, to: stock + taken.quantity }] : []
  })

/** "Parfum Rose 300 botol, Parfum Oud 300 botol" */
export const describeDeliveryItems = (delivery: Pick<CustomerDelivery, 'items'>, items: OrderedItem[]) =>
  items
    .flatMap(({ id, product_name, unit }) => {
      const sent = delivery.items.find(({ sales_order_item_id }) => sales_order_item_id === id)
      return sent ? [`${product_name} ${formatNumber(sent.quantity)} ${unit}`] : []
    })
    .join(', ')
