import TextField from '@mui/material/TextField'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { cancelDeliveryOrder, rejectDeliveryReceipt, type DeliveryOrder } from '../../api/deliveryOrder'
import { cancelSalesOrder, refuseTransfer, rejectSalesOrder, SALES_ORDERS_QUERY_KEY, type SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import DialogActions from '../global/DialogActions'
import DialogPanel from '../global/DialogPanel'
import FieldLabel from '../global/FieldLabel'
import { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'

const FORM_ID = 'sales-order-reason'
const REASON_MAX_LENGTH = 200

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
  order: SalesOrder
  /** Which delivery a receipt belongs to */
  delivery?: DeliveryOrder
  onClose: () => void
  onDone: (order: SalesOrder) => void
}

/** Every refusal has a reason, because the buyer has to know what to do next */
export function ReasonDialog({ kind, order, delivery, onClose, onDone }: ReasonDialogProps) {
  const queryClient = useQueryClient()
  const { title, submit, placeholder, send } = KINDS[kind]
  const [reason, setReason] = useState('')
  const refuse = useMutation({
    mutationFn: send,
    onSuccess: (latest) => {
      onClose()
      onDone(latest)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: SALES_ORDERS_QUERY_KEY }),
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (reason.trim()) refuse.mutate({ id: order.id, deliveryId: delivery?.id, reason: reason.trim() })
  }

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={460}
      title={title}
      subtitle={delivery?.do_no ?? order.so_no}
      footer={<DialogActions formId={FORM_ID} submitLabel={submit} pendingLabel="Menyimpan..." isPending={refuse.isPending} isDisabled={!reason.trim()} isDanger onCancel={onClose} />}
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 sm:px-7 sm:py-5">
        <FormErrorMessage message={refuse.isError ? getApiErrorMessage(refuse.error, 'Gagal disimpan. Silakan coba lagi.') : null} />
        <div className="flex flex-col gap-2">
          <FieldLabel required hint={kind === 'delivery' ? DELIVERY_HINT : 'Dibaca oleh customer.'}>
            Alasan
          </FieldLabel>
          <TextField
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder={placeholder}
            multiline
            minRows={2}
            autoFocus
            fullWidth
            sx={dialogInputSx}
            slotProps={{ htmlInput: { maxLength: REASON_MAX_LENGTH, 'aria-label': 'Alasan' } }}
          />
        </div>
      </form>
    </DialogPanel>
  )
}
