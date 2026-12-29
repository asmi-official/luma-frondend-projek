import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type FormEvent } from 'react'
import { uploadDeliveryReceipt, type DeliveryOrder } from '../../api/deliveryOrder'
import { SALES_ORDERS_QUERY_KEY, type SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import DialogActions from '../global/DialogActions'
import DialogPanel from '../global/DialogPanel'
import { FormErrorMessage } from '../global/FormDrawer'

const FORM_ID = 'delivery-receipt'

type ReceiptDialogProps = { orderId: string; delivery: DeliveryOrder; photo: File; onClose: () => void; onDone: (order: SalesOrder) => void }

/** The photo finishes the delivery and cannot be replaced, so it is looked at once more first */
export function ReceiptDialog({ orderId, delivery, photo, onClose, onDone }: ReceiptDialogProps) {
  const queryClient = useQueryClient()
  const [preview, setPreview] = useState<string>()
  useEffect(() => {
    const url = URL.createObjectURL(photo)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  const upload = useMutation({
    mutationFn: uploadDeliveryReceipt,
    onSuccess: (order) => {
      onClose()
      onDone(order)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: SALES_ORDERS_QUERY_KEY }),
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    upload.mutate({ orderId, id: delivery.id, photo })
  }

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={460}
      title="Pakai foto ini?"
      subtitle={delivery.do_no}
      footer={<DialogActions formId={FORM_ID} submitLabel="Ya, DO Selesai" pendingLabel="Mengunggah..." isPending={upload.isPending} onCancel={onClose} />}
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-3 p-4 sm:px-7 sm:py-5">
        <FormErrorMessage message={upload.isError ? getApiErrorMessage(upload.error, 'Foto gagal diunggah. Silakan coba lagi.') : null} />
        <img src={preview} alt="Foto surat jalan yang dipilih" className="max-h-[50vh] w-full rounded-lg border border-[#ebedf1] object-contain" />
        <p className="text-[13px] leading-[1.5] text-[#6a7789]">Pastikan nomor DO dan tanda tangan penerima terbaca jelas.</p>
      </form>
    </DialogPanel>
  )
}
