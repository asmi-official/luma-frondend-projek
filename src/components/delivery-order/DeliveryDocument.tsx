import { Send } from 'lucide-react'
import { downloadDeliveryNote, sendDeliveryNote, type DeliveryOrder } from '../../api/deliveryOrder'
import type { SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatDateTime } from '../../utils/date'
import DocumentHolders from '../document/DocumentHolders'
import DownloadPdfButton from '../document/DownloadPdfButton'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'
import type { DeliverySource } from './deliveryProgress'
import { useDeliveryAction } from './useDeliveryAction'

type DeliveryDocumentProps = { order: DeliverySource; delivery: DeliveryOrder; onUpdated: (order: SalesOrder) => void }

/** The final delivery note, which the customer gets as soon as the goods are signed for */
export function DeliveryDocument({ order, delivery, onUpdated }: DeliveryDocumentProps) {
  const send = useDeliveryAction(sendDeliveryNote, onUpdated)
  const { note_sent_at, received_at, recipient_name } = delivery
  // An earlier one was the note on its way, not the signed one
  const isSent = note_sent_at !== null && note_sent_at >= received_at!

  return (
    <div className="flex flex-col gap-3 border-t border-[#ebedf1] pt-3">
      <h4 className="text-sm font-semibold text-[#20242d]">Dokumen resmi</h4>
      <DocumentHolders
        holders={[
          { name: 'Penjual', note: 'Surat jalan dan foto bertanda tangan tersimpan', hasDocument: true },
          { name: 'Customer', note: isSent ? `Terkirim ke WhatsApp customer, ${formatDateTime(note_sent_at)}` : `Belum terkirim ke WhatsApp ${recipient_name}`, hasDocument: isSent },
        ]}
      />
      <DownloadPdfButton label="Unduh Surat Jalan" onDownload={() => downloadDeliveryNote({ orderId: order.id, delivery })} />
      <div className="flex">
        <PanelButton isOutlined icon={<Send size={18} />} disabled={send.isPending} onClick={() => send.mutate({ orderId: order.id, id: delivery.id })}>
          {send.isPending ? 'Mengirim...' : isSent ? 'Kirim Ulang ke Customer' : 'Kirim ke Customer'}
        </PanelButton>
      </div>
      <FormErrorMessage message={send.isError ? getApiErrorMessage(send.error, 'Surat jalan gagal dikirim. Silakan coba lagi.') : null} />
    </div>
  )
}
