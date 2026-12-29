import { useState } from 'react'
import { cancelSalesOrder, type SalesOrder } from '../../api/salesOrder'
import type { Attachment } from '../../utils/attachment'
import { useDeliveryAction } from '../delivery-order/useDeliveryAction'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import LabeledField from '../global/LabeledField'
import MoneySummary from '../global/MoneySummary'
import ReasonForm from '../global/ReasonForm'
import { transferredOf } from '../toko/orderStatus'

type CancelSalesOrderProps = { order: SalesOrder; onClose: () => void; onDone: (order: SalesOrder) => void }

/** Calls an order off before it is paid; what the customer already transferred goes back first */
export function CancelSalesOrder({ order, onClose, onDone }: CancelSalesOrderProps) {
  const [proof, setProof] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const cancel = useDeliveryAction(cancelSalesOrder, onDone)
  const received = transferredOf(order)

  return (
    <>
      <ReasonForm
        title="Batalkan Pesanan?"
        subtitle={`${order.so_no}, ${order.buyer_name}`}
        submitLabel="Ya, Batalkan"
        placeholder="Contoh: customer tidak jadi memesan"
        hint="Dibaca oleh customer."
        isIncomplete={received > 0 && !proof?.file}
        onSend={(reason) => cancel.mutateAsync({ id: order.id, reason, proof: proof?.file })}
        onClose={onClose}
        lead={received > 0 && <MoneySummary rows={[['Tagihan', Number(order.total)], ['Uang yang sudah masuk', received]]} total={['Harus dikembalikan', received]} />}
      >
        {received > 0 && (
          <LabeledField label="Bukti pengembalian" hint="Pesanan belum lunas, jadi belum dihitung sebagai penjualan dan tidak perlu Return.">
            <AttachmentUpload value={proof} onChange={setProof} onPreview={setPreview} />
          </LabeledField>
        )}
      </ReasonForm>
      <AttachmentPreviewModal attachment={preview} title="Bukti pengembalian" onClose={() => setPreview(null)} />
    </>
  )
}
