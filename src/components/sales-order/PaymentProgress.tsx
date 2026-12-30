import type { ReactNode } from 'react'
import type { SalesOrder } from '../../api/salesOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import InfoNote from '../global/InfoNote'
import MoneySummary from '../global/MoneySummary'
import PanelButton from '../global/PanelButton'
import { ScheduleCard } from '../payment-terms/ScheduleCard'
import { isOverdue } from '../payment-terms/terms'
import { isReceivedUnpaid, isTransferToCheck, isWaitingForApproval } from '../toko/orderStatus'

type PaymentProgressProps = { order: SalesOrder; onChangeTerms: () => void }

/** How far a DP or Tempo order is paid, and what it waits for */
export function PaymentProgress({ order, onChangeTerms }: PaymentProgressProps) {
  if (order.payment_term === 'full' || order.status === 'cancelled') return null
  const { bill } = order
  const credit = Number(order.credit_amount)
  const canChange = order.status === 'confirmed' && bill.transferred === 0 && !isTransferToCheck(order)

  return (
    <>
      <ScheduleCard schedule={bill.schedule} isOverdue={isOverdue(order)} />
      {credit > 0 && <MoneySummary rows={[['Total pesanan', Number(order.total)], [order.credit_notes.some(({ bill_amount }) => bill_amount > 0) ? 'Dipotong return dan credit note' : 'Dipotong return', credit]]} total={['Tagihan baru', bill.payable]} />}
      {order.change_request && isWaitingForApproval(order) && <InfoNote title="Customer minta diubah">{order.change_request}</InfoNote>}
      <Waiting order={order} />
      {canChange && (
        <div className="flex">
          <PanelButton isOutlined onClick={onChangeTerms}>
            Ubah Cara Bayar
          </PanelButton>
        </div>
      )}
    </>
  )
}

function Waiting({ order }: { order: SalesOrder }): ReactNode {
  const { bill, status, payment_term } = order
  if (isTransferToCheck(order) || order.paid_at || order.written_off_at) return null
  const rest = formatRupiahWithPrefix(bill.remaining)
  if (isWaitingForApproval(order)) return order.change_request ? null : <InfoNote title="Menunggu customer setuju">Customer membuka link di WhatsApp lalu menekan Saya Setuju. Sesudah itu jadwalnya terkunci.</InfoNote>
  if (status === 'confirmed') return <InfoNote title="Menunggu DP">DO bisa dibuat sesudah {formatRupiahWithPrefix(bill.due_now)} masuk.</InfoNote>
  if (isReceivedUnpaid(order)) return <InfoNote title="Belum masuk penjualan">Pesanan ini dihitung sebagai penjualan sesudah lunas. Customer diingatkan otomatis lewat WhatsApp.</InfoNote>
  if (order.balance_due === 'before_shipping') return <InfoNote title="Barang bisa dikerjakan, belum bisa dikirim">Sisa {rest} dibayar dulu, sesudah itu DO bisa dibuat.</InfoNote>
  if (order.hold) return null
  return (
    <InfoNote title="DO sudah bisa dibuat">
      {payment_term === 'deposit' ? 'Uang DP sudah pas.' : 'Customer sudah setuju.'} {payment_term === 'deposit' ? 'Sisa' : 'Tagihan'} {rest} tercatat di Hutang Piutang.
    </InfoNote>
  )
}
