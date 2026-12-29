import type { PurchaseOrder } from '../../api/purchaseOrder'
import StatusPill from '../global/StatusPill'
import { goodsStatusOf, paymentStatusOf } from './purchaseOrderStatus'

type OrderPillProps = { order: PurchaseOrder }

export function GoodsPill({ order }: OrderPillProps) {
  const { tone, label } = goodsStatusOf(order)
  return <StatusPill tone={tone}>{label}</StatusPill>
}

export function PaymentPill({ order }: OrderPillProps) {
  const payment = paymentStatusOf(order)
  return payment && <StatusPill tone={payment.tone}>{payment.label}</StatusPill>
}
