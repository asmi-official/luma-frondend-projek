import TextField from '@mui/material/TextField'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { rejectSalesOrder, SALES_ORDERS_QUERY_KEY, type SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import DialogActions from '../global/DialogActions'
import DialogPanel from '../global/DialogPanel'
import FieldLabel from '../global/FieldLabel'
import { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'

const FORM_ID = 'reject-sales-order'
const REASON_MAX_LENGTH = 200

type RejectSalesOrderProps = { order: SalesOrder; open: boolean; onClose: () => void; onRejected: (order: SalesOrder) => void }

/** Always with a reason, because the buyer has to know what to do next */
export function RejectSalesOrder({ order, open, onClose, onRejected }: RejectSalesOrderProps) {
  const queryClient = useQueryClient()
  const [reason, setReason] = useState('')
  const reject = useMutation({
    mutationFn: rejectSalesOrder,
    onSuccess: (latest) => {
      onClose()
      onRejected(latest)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: SALES_ORDERS_QUERY_KEY }),
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (reason.trim()) reject.mutate({ id: order.id, reason: reason.trim() })
  }

  return (
    <DialogPanel
      open={open}
      onClose={onClose}
      width={460}
      title="Tolak Pesanan?"
      subtitle={order.so_no}
      footer={<DialogActions formId={FORM_ID} submitLabel="Ya, Tolak" pendingLabel="Menolak..." isPending={reject.isPending} isDisabled={!reason.trim()} isDanger onCancel={onClose} />}
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 sm:px-7 sm:py-5">
        <FormErrorMessage message={reject.isError ? getApiErrorMessage(reject.error, 'Pesanan gagal ditolak. Silakan coba lagi.') : null} />
        <div className="flex flex-col gap-2">
          <FieldLabel required hint="Dibaca oleh pembeli dan tidak bisa diubah lagi.">
            Alasan
          </FieldLabel>
          <TextField
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Contoh: jadwal produksi bulan ini sudah penuh"
            multiline
            minRows={2}
            autoFocus
            fullWidth
            sx={dialogInputSx}
            slotProps={{ htmlInput: { maxLength: REASON_MAX_LENGTH, 'aria-label': 'Alasan penolakan' } }}
          />
        </div>
      </form>
    </DialogPanel>
  )
}
