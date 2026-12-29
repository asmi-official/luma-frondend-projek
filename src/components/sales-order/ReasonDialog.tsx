import { cancelDeliveryOrder, rejectDeliveryReceipt, type DeliveryOrder } from '../../api/deliveryOrder'
import { cancelSalesOrder, refuseTransfer, rejectSalesOrder, type SalesOrder } from '../../api/salesOrder'
import { useDeliveryAction } from '../delivery-order/useDeliveryAction'
import ReasonForm from '../global/ReasonForm'

const DELIVERY_HINT = 'Tersimpan bersama DO ini dan tidak bisa dihapus. Jumlahnya bisa dikirim lagi dengan DO baru, dan surat jalan yang sudah dicetak jangan dipakai lagi.'

const KINDS = {
  reject: { title: 'Tolak Pesanan?', submit: 'Ya, Tolak', placeholder: 'Contoh: jadwal produksi bulan ini sudah penuh', send: rejectSalesOrder },
  cancel: { title: 'Batalkan Pesanan?', submit: 'Ya, Batalkan', placeholder: 'Contoh: customer tidak jadi memesan', send: cancelSalesOrder },
  transfer: { title: 'Bukti Tidak Sesuai?', submit: 'Minta Bukti Baru', placeholder: 'Contoh: uangnya belum masuk ke rekening kami', send: refuseTransfer },
  receipt: { title: 'Foto Tidak Sesuai?', submit: 'Minta Foto Baru', placeholder: 'Contoh: tanda tangan penerima belum ada', send: rejectDeliveryReceipt },
  delivery: { title: 'Batalkan DO Ini?', submit: 'Ya, Batalkan', placeholder: 'Contoh: drivernya ganti', send: cancelDeliveryOrder },
}

export type RefusalKind = keyof typeof KINDS

type ReasonDialogProps = {
  kind: RefusalKind
  order: Pick<SalesOrder, 'id' | 'so_no'>
  /** Which delivery a receipt belongs to */
  delivery?: DeliveryOrder
  onClose: () => void
  onDone: (order: SalesOrder) => void
}

/** Every refusal has a reason, because the buyer has to know what to do next */
export function ReasonDialog({ kind, order, delivery, onClose, onDone }: ReasonDialogProps) {
  const { title, submit, placeholder, send } = KINDS[kind]
  const refuse = useDeliveryAction(send, onDone)
  return (
    <ReasonForm
      title={title}
      subtitle={delivery?.do_no ?? order.so_no}
      submitLabel={submit}
      placeholder={placeholder}
      hint={kind === 'delivery' ? DELIVERY_HINT : 'Dibaca oleh customer.'}
      onSend={(reason) => refuse.mutateAsync({ id: order.id, deliveryId: delivery?.id, reason })}
      onClose={onClose}
    />
  )
}
