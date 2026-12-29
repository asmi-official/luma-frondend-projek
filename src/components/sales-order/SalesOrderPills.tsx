import type { SalesOrder } from '../../api/salesOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { isShortOfStock } from '../delivery-order/deliveryProgress'
import StatusPill from '../global/StatusPill'
import { orderStatusOf } from '../toko/orderStatus'

/** The status of an order with what still needs attention */
export function SalesOrderPills({ order }: { order: SalesOrder }) {
  const { tone, label } = orderStatusOf(order)
  return (
    <span className="flex flex-wrap gap-1.5">
      <StatusPill tone={tone}>{label}</StatusPill>
      {order.is_test && <StatusPill tone="gray">Tes</StatusPill>}
      {isShortOfStock(order) && !order.is_test && <StatusPill tone="amber">Stok Kurang</StatusPill>}
      {order.refund_due && !order.refunded_at && <StatusPill tone="amber">Lebih {formatRupiahWithPrefix(Number(order.refund_due))}</StatusPill>}
    </span>
  )
}
