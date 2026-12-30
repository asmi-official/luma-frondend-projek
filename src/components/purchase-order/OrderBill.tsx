import type { PurchaseOrder } from '../../api/purchaseOrder'
import InfoNote from '../global/InfoNote'
import MoneySummary from '../global/MoneySummary'
import { ScheduleCard } from '../payment-terms/ScheduleCard'
import { isOverdue } from '../payment-terms/terms'

/** What was agreed about paying, and what is left of it. An order that is paid at once needs neither */
export function OrderBill({ order }: { order: PurchaseOrder }) {
  const { payment_term, status, paid, paid_at, payable, remaining, schedule } = order
  if (status === 'cancelled') return null
  const credit = Number(order.credit_amount)
  return (
    <>
      {payment_term !== 'full' && <ScheduleCard schedule={schedule} isOverdue={isOverdue(order)} />}
      {!paid_at && (credit > 0 || order.closed_at) && (
        <MoneySummary
          rows={[
            [order.closed_at ? 'Barang yang datang' : 'Total PO', payable + credit],
            ...(credit > 0 ? [['Dipotong return atau klaim', credit] as [string, number]] : []),
            ...(paid > 0 ? [['Sudah dibayar', paid] as [string, number]] : []),
          ]}
          total={['Sisa hutang', remaining]}
        />
      )}
      {payment_term !== 'full' && !paid_at && <InfoNote>Barang yang kurang, rusak, atau tidak jadi dikirim memotong hutangnya. Jatuh tempo dihitung dari hari semua barang diterima.</InfoNote>}
    </>
  )
}
