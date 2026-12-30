import { useMutation } from '@tanstack/react-query'
import { MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { sendDeliveryNote, uploadDeliveryReceipt, type DeliveryOrder } from '../../api/deliveryOrder'
import type { SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { deliveryNoteUrl } from '../../lib/publicPaths'
import CopyButton from '../global/CopyButton'
import { useObjectUrl } from '../../hooks/useObjectUrl'
import { FormErrorMessage } from '../global/FormDrawer'
import { CancelDelivery } from './CancelDelivery'
import type { DeliverySource } from './deliveryProgress'
import { PhotoPickButton } from './PhotoPickButton'
import { ReceiptDialog } from './ReceiptDialog'
import { useDeliveryAction } from './useDeliveryAction'

type ShippingStepsProps = { order: DeliverySource; delivery: DeliveryOrder; onUpdated: (order: SalesOrder) => void }

/** While the goods are on their way: get the photo of the signed note, or call the delivery off */
export function ShippingSteps({ order, delivery, onUpdated }: ShippingStepsProps) {
  const { courier } = delivery
  const [isCancelling, setIsCancelling] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)

  return (
    <>
      {courier && <CustomerLink orderId={order.id} delivery={delivery} />}
      <PhotoPickButton label={courier ? 'Unggah POD dari Customer' : 'Unggah POD (foto tanda tangan)'} isPrimary={!courier} onPick={setPhoto} />
      {photo && <PickedReceipt order={order} delivery={delivery} photo={photo} onUpdated={onUpdated} onClose={() => setPhoto(null)} />}
      <p className="text-[13px] leading-[1.5] text-[#6a7789]">
        {courier ? 'Pakai ini kalau customer mengirim fotonya lewat chat.' : 'DO selesai setelah POD diunggah: foto surat jalan yang ditandatangani customer.'}
      </p>
      <button type="button" onClick={() => setIsCancelling(true)} className="h-9 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
        Batalkan DO
      </button>
      {isCancelling && <CancelDelivery order={order} delivery={delivery} onClose={() => setIsCancelling(false)} onDone={onUpdated} />}
    </>
  )
}

/** The team saw the photo itself, so the delivery is finished at once */
function PickedReceipt({ order, delivery, photo, onUpdated, onClose }: ShippingStepsProps & { photo: File; onClose: () => void }) {
  const upload = useDeliveryAction(uploadDeliveryReceipt, onUpdated)
  const preview = useObjectUrl(photo)
  return (
    <ReceiptDialog order={order} delivery={delivery} onSend={(handover) => upload.mutateAsync({ orderId: order.id, id: delivery.id, photo, ...handover })} onClose={onClose}>
      <img src={preview} alt="Foto surat jalan yang dipilih" className="max-h-60 w-full rounded-lg border border-[#ebedf1] object-contain" />
      <p className="text-[13px] leading-[1.5] text-[#6a7789]">Pastikan nomor DO dan tanda tangan penerima terbaca jelas. Foto tidak bisa diganti setelah disimpan.</p>
    </ReceiptDialog>
  )
}

/** The driver does not bring the photo back, so the customer sends it through this link */
function CustomerLink({ orderId, delivery: { id, receipt_reject_reason } }: { orderId: string; delivery: DeliveryOrder }) {
  const send = useMutation({ mutationFn: sendDeliveryNote })
  const url = deliveryNoteUrl(id)

  return (
    <div className="flex flex-col gap-3 rounded-lg bg-[#f6f7fe] p-3 text-[13px] leading-[1.5]">
      <div className="text-[#4d5057]">
        <p className="font-semibold text-[#20242d]">{receipt_reject_reason ? 'Menunggu foto baru dari customer' : 'Menunggu foto dari customer'}</p>
        <p className="break-words">{receipt_reject_reason ? `Foto sebelumnya tidak sesuai: ${receipt_reject_reason}` : 'Customer mengunggah foto surat jalan yang sudah ditandatangani lewat link ini.'}</p>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-lg bg-white py-1.5 pr-1.5 pl-3">
        <span className="min-w-0 truncate text-[#6a7789]">{url.replace(/^https?:\/\//, '')}</span>
        <CopyButton value={url} label="link surat jalan" />
      </div>
      <button
        type="button"
        onClick={() => send.mutate({ orderId, id })}
        disabled={send.isPending || send.isSuccess}
        className="flex h-10 items-center justify-center gap-2 rounded-xl border border-[#c8e9d4] bg-white font-semibold text-[#17734a] hover:bg-[#e7f4ec] disabled:opacity-60"
      >
        <MessageCircle size={16} />
        {send.isPending ? 'Mengirim...' : send.isSuccess ? 'Terkirim ke WhatsApp' : 'Kirim Ulang ke WhatsApp'}
      </button>
      <FormErrorMessage message={send.isError ? getApiErrorMessage(send.error, 'Gagal dikirim. Salin link-nya, lalu kirim sendiri.') : null} />
    </div>
  )
}
