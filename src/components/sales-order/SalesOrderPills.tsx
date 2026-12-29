import type { SalesOrder } from '../../api/salesOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { isShortOfStock } from '../delivery-order/deliveryProgress'
import StatusPill from '../global/StatusPill'
import { isOverdue } from '../payment-terms/terms'
import { isReceivedUnpaid, orderStatusOf } from '../toko/orderStatus'

/** The status of an order with what still needs attention */
export function SalesOrderPills({ order }: { order: SalesOrder }) {
  const { tone, label } = orderStatusOf(order)
  const isLate = isOverdue(order)
  return (
    <span className="flex flex-wrap gap-1.5">
      <StatusPill tone={tone}>{label}</StatusPill>
      {isReceivedUnpaid(order) && <StatusPill tone={isLate ? 'red' : 'amber'}>{isLate ? 'Telat' : 'Sisa'} {formatRupiahWithPrefix(order.bill.remaining)}</StatusPill>}
      {order.written_off_at && <StatusPill tone="red">Tidak Tertagih</StatusPill>}
      {order.status === 'sent' && order.paid_at && order.payment_term !== 'full' && <StatusPill tone="green">Lunas</StatusPill>}
      {order.hold && <StatusPill tone="red">DO Ditahan</StatusPill>}
      {order.is_test && <StatusPill tone="gray">Tes</StatusPill>}
      {isShortOfStock(order) && !order.is_test && <StatusPill tone="amber">Stok Kurang</StatusPill>}
      {order.refund_due && !order.refunded_at && <StatusPill tone="amber">Lebih {formatRupiahWithPrefix(Number(order.refund_due))}</StatusPill>}
    </span>
  )
}
