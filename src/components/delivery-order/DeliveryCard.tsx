import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Camera, Download, FileText } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { cancelDeliveryOrder, downloadDeliveryNote, type DeliveryOrder } from '../../api/deliveryOrder'
import { SALES_ORDERS_QUERY_KEY, type SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { attachmentFromUrl, isPdfAttachment } from '../../utils/attachment'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import CustomConfirmModal from '../global/CustomConfirmModal'
import { FormErrorMessage } from '../global/FormDrawer'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { DELIVERY_STATUS, describeDeliveryItems } from './deliveryProgress'
import { ReceiptDialog } from './ReceiptDialog'

type DeliveryCardProps = { order: SalesOrder; delivery: DeliveryOrder; onUpdated: (order: SalesOrder) => void }

/** One delivery: take the note along, then photograph it once the customer has signed */
export function DeliveryCard({ order, delivery, onUpdated }: DeliveryCardProps) {
  const { status, do_no, created_at, sender_name, recipient_name } = delivery
  const isShipping = status === 'shipping'
  const { label, tone } = DELIVERY_STATUS[status]
  const people = [formatDay(created_at), sender_name && `dibawa ${sender_name}`, `penerima ${recipient_name}`].filter(Boolean).join(', ')

  return (
    <section className={`flex flex-col gap-3 rounded-xl border p-4 ${isShipping ? 'border-[#4e5bd6]' : 'border-[#ebedf1]'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold break-all text-[#20242d]">{do_no}</h3>
        <StatusPill tone={tone}>{label}</StatusPill>
      </div>
      <div className="text-[13px] leading-[1.5] break-words text-[#6a7789]">
        <p>{people}</p>
        <p>{describeDeliveryItems(delivery, order.items)}</p>
      </div>
      {status === 'received' && <SignedNote delivery={delivery} />}
      {status !== 'cancelled' && <NoteDownload orderId={order.id} delivery={delivery} />}
      {isShipping && <ShippingSteps orderId={order.id} delivery={delivery} onUpdated={onUpdated} />}
    </section>
  )
}

function NoteDownload({ orderId, delivery }: { orderId: string; delivery: DeliveryOrder }) {
  const download = useMutation({ mutationFn: downloadDeliveryNote })
  return (
    <>
      <FormErrorMessage message={download.isError ? 'Surat jalan gagal diunduh. Silakan coba lagi.' : null} />
      <button
        type="button"
        onClick={() => download.mutate({ orderId, delivery })}
        disabled={download.isPending}
        className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#4e5bd6] bg-white px-3 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc] disabled:opacity-60"
      >
        <Download size={18} />
        {download.isPending ? 'Mengunduh...' : 'Unduh Surat Jalan'}
      </button>
    </>
  )
}

function ShippingSteps({ orderId, delivery, onUpdated }: { orderId: string; delivery: DeliveryOrder; onUpdated: (order: SalesOrder) => void }) {
  const queryClient = useQueryClient()
  const [photo, setPhoto] = useState<File | null>(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const cancel = useMutation({
    mutationFn: cancelDeliveryOrder,
    onSuccess: onUpdated,
    onSettled: () => {
      setIsCancelling(false)
      return queryClient.invalidateQueries({ queryKey: SALES_ORDERS_QUERY_KEY })
    },
  })

  const pickPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    setPhoto(event.target.files?.[0] ?? null)
    // So the same photo can be picked again
    event.target.value = ''
  }

  return (
    <>
      <label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#4e5bd6] px-3 text-sm font-semibold text-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#4e5bd6] hover:bg-[#3f4bc0]">
        <Camera size={18} />
        Unggah Foto Tanda Tangan
        <input type="file" accept="image/*" onChange={pickPhoto} className="sr-only" />
      </label>
      <p className="text-[13px] leading-[1.5] text-[#6a7789]">DO selesai setelah foto surat jalan yang ditandatangani customer diunggah.</p>
      <FormErrorMessage message={cancel.isError ? getApiErrorMessage(cancel.error, 'DO gagal dibatalkan. Silakan coba lagi.') : null} />
      <button type="button" onClick={() => setIsCancelling(true)} className="h-9 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
        Batalkan DO
      </button>
      {photo && <ReceiptDialog orderId={orderId} delivery={delivery} photo={photo} onClose={() => setPhoto(null)} onDone={onUpdated} />}
      <CustomConfirmModal
        open={isCancelling}
        title="Batalkan DO ini?"
        description="Jumlahnya kembali menjadi sisa yang belum dikirim. Surat jalan yang sudah dicetak jangan dipakai lagi."
        cancelText="Kembali"
        confirmText="Ya, Batalkan"
        isLoading={cancel.isPending}
        onConfirm={() => cancel.mutate({ orderId, id: delivery.id })}
        onCancel={() => setIsCancelling(false)}
      />
    </>
  )
}

function SignedNote({ delivery: { receipt_url, received_at, recipient_name } }: { delivery: DeliveryOrder }) {
  const [isOpen, setIsOpen] = useState(false)
  const attachment = { ...attachmentFromUrl(receipt_url!)!, name: 'Surat jalan' }
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} aria-label="Perbesar foto surat jalan" className="overflow-hidden rounded-lg border border-[#ebedf1] bg-[#fafafb]">
        {isPdfAttachment(attachment) ? <FileText size={40} strokeWidth={1.5} className="mx-auto my-4 text-[#d1293d]" /> : <img src={receipt_url!} alt="Surat jalan yang sudah ditandatangani" className="max-h-60 w-full object-contain" />}
      </button>
      <p className="text-[13px] font-medium text-[#17734a]">
        Diterima {recipient_name}, {formatDay(received_at!)}
      </p>
      <AttachmentPreviewModal attachment={isOpen ? attachment : null} title="Surat jalan" onClose={() => setIsOpen(false)} />
    </>
  )
}
