import type { PurchaseOrder, PurchaseOrderItem, PurchaseReceipt } from '../../api/purchaseOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatPacked, type PackedAmount } from '../../utils/pack'
import { isOverdue } from '../payment-terms/terms'
import { isWaitingForSupplier } from './paymentStatus'
import type { StatusPillTone } from '../global/StatusPill'

type Pill = { label: string; tone: StatusPillTone }

type Paying = Pick<PurchaseOrder, 'status' | 'paid_at' | 'payments'>
type Owing = Paying & Pick<PurchaseOrder, 'payment_term' | 'due_date' | 'paid' | 'remaining' | 'due_now'>

/** The supplier still checks the money, or says it is not there */
const isMoneyOpen = ({ payments }: Pick<PurchaseOrder, 'payments'>) => payments.some((payment) => payment.state === 'denied' || isWaitingForSupplier(payment))

/** All goods are in, paid, and the supplier has the money, so there is nothing left to do */
export const isFinished = (order: Paying) => order.status === 'received' && order.paid_at !== null && !isMoneyOpen(order)

/** The supplier wants something else and has not agreed since */
export const isChangeRequested = ({ status, approved_at, change_requested_at }: Pick<PurchaseOrder, 'status' | 'approved_at' | 'change_requested_at'>) =>
  (status === 'ordered' || status === 'partial') && !approved_at && change_requested_at !== null

type GoodsState = Pick<PurchaseOrder, 'status' | 'paid_at' | 'closed_at' | 'approved_at' | 'change_requested_at' | 'payments'>

export function goodsStatusOf(order: GoodsState): Pill {
  if (order.status === 'ordered') {
    if (order.approved_at) return { label: 'Resmi, Menunggu Barang', tone: 'purple' }
    return isChangeRequested(order) ? { label: 'Supplier Minta Diubah', tone: 'red' } : { label: 'Menunggu Supplier', tone: 'amber' }
  }
  if (order.status === 'partial') return { label: 'Datang Sebagian', tone: 'purple' }
  if (order.status === 'cancelled') return { label: 'Dibatalkan', tone: 'red' }
  if (isFinished(order)) return { label: 'Selesai', tone: 'green' }
  return order.closed_at ? { label: 'Sisa Ditutup', tone: 'purple' } : { label: 'Barang Lengkap', tone: 'green' }
}

/** Null for a cancelled order: nothing has to be paid, and what was paid came back */
export function paymentStatusOf({ status, paid_at, payments, payment_term, due_date, paid, remaining, due_now }: Owing): Pill | null {
  if (status === 'cancelled') return null
  if (payments.some(({ state }) => state === 'denied')) return { label: 'Uang Belum Diterima', tone: 'red' }
  if (!paid_at) {
    if (isOverdue({ paid_at, due_date })) return { label: `Telat ${formatRupiahWithPrefix(remaining)}`, tone: 'red' }
    if (paid > 0 || due_date) return { label: `Sisa ${formatRupiahWithPrefix(remaining)}`, tone: 'amber' }
    return { label: due_now < remaining ? 'DP Belum Dibayar' : payment_term === 'tempo' ? 'Tempo' : 'Belum Dibayar', tone: 'gray' }
  }
  return isMoneyOpen({ payments }) ? { label: 'Dibayar, Menunggu Dicek', tone: 'amber' } : { label: 'Lunas', tone: 'green' }
}

/** Rounded, because decimals like 0,3 are not exact in a computer */
export const restOf = ({ quantity, received }: Pick<PurchaseOrderItem, 'quantity' | 'received'>) => Math.round((quantity - received) * 100) / 100

type NamedGoods = { name: string; is_bonus?: boolean }

/** The same material can be both bought and given in one order */
export const goodsName = ({ name, is_bonus }: NamedGoods) => (is_bonus ? `${name} (bonus)` : name)

export const describeGoods = (items: (PackedAmount & NamedGoods)[]) =>
  items.map((item) => `${goodsName(item)} ${formatPacked(item)}`).join(', ')

type ReceiptAmount = 'quantity' | 'rejected_quantity' | 'bonus_quantity' | 'excess_quantity'

export type OrderedGoods = Omit<PackedAmount, 'quantity'> & NamedGoods & { id: string }

/** The goods of one arrival, by the names of the order; without the ones that have none of this amount */
export const goodsOf = (receipt: Pick<PurchaseReceipt, 'items'>, items: OrderedGoods[], amount: ReceiptAmount = 'quantity') =>
  receipt.items.flatMap((line) => {
    const item = items.find(({ id }) => id === line.purchase_order_item_id)
    return item && line[amount] > 0 ? [{ ...item, quantity: line[amount], reason: line.reject_reason }] : []
  })
