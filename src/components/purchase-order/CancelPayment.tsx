import { cancelPayment, type PurchaseOrder, type PurchasePayment } from '../../api/purchaseOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ReasonForm from '../global/ReasonForm'
import { usePurchaseAction } from './usePurchaseAction'

/** The money never arrived, so the order is unpaid again */
export function CancelPayment({ order, payment, onClose }: { order: PurchaseOrder; payment: PurchasePayment; onClose: () => void }) {
  const cancel = usePurchaseAction(cancelPayment)
  return (
    <ReasonForm
      title="Batalkan Pembayaran Ini?"
      subtitle={`${formatRupiahWithPrefix(payment.amount)}, ${order.po_no}`}
      submitLabel="Ya, Batalkan"
      placeholder="Contoh: salah rekening, uangnya kembali"
      hint="Pastikan uangnya memang tidak sampai ke supplier. PO kembali belum dibayar, dan Pengeluarannya dibalik hari ini."
      onSend={(reason) => cancel.mutateAsync({ id: order.id, paymentId: payment.id, reason })}
      onClose={onClose}
    />
  )
}
