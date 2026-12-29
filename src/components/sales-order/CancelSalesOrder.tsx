import { useState } from 'react'
import { cancelSalesOrder, type CancelledSide, type SalesOrder } from '../../api/salesOrder'
import type { Attachment } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { useDeliveryAction } from '../delivery-order/useDeliveryAction'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import MoneySummary from '../global/MoneySummary'
import ReasonForm from '../global/ReasonForm'
import SegmentedChoice from '../global/SegmentedChoice'
import { forfeitedOf } from './forfeited'

type CancelSalesOrderProps = { order: SalesOrder; onClose: () => void; onDone: (order: SalesOrder) => void }

const SIDES: { value: CancelledSide; label: string }[] = [
  { value: 'customer', label: 'Customer' },
  { value: 'seller', label: 'Kami' },
]

/** Calls an order off before it is paid in full; what came in goes back first, except a deposit the customer agreed to lose */
export function CancelSalesOrder({ order, onClose, onDone }: CancelSalesOrderProps) {
  const [side, setSide] = useState<CancelledSide | null>(null)
  const [proof, setProof] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const cancel = useDeliveryAction(cancelSalesOrder, onDone)

  const received = order.bill.transferred
  const asksSide = received > 0 && order.payment_term !== 'full'
  const forfeited = asksSide ? forfeitedOf(order, side) : 0
  const refund = received - forfeited
  const isDecided = !asksSide || side !== null

  return (
    <>
      <ReasonForm
        title="Batalkan Pesanan?"
        subtitle={`${order.so_no}, ${order.buyer_name}`}
        submitLabel="Ya, Batalkan"
        placeholder="Contoh: customer tidak jadi memesan"
        hint="Dibaca oleh customer."
        isIncomplete={!isDecided || (refund > 0 && !proof?.file)}
        onSend={(reason) => cancel.mutateAsync({ id: order.id, reason, ...(side && { cancelled_by: side }), proof: refund > 0 ? proof?.file : undefined })}
        onClose={onClose}
        lead={
          received > 0 && (
            <>
              {asksSide && (
                <LabeledField label="Siapa yang membatalkan?" hint={`Kesepakatan di invoice: ${order.deposit_refundable ? 'DP kembali' : 'DP hangus'} kalau customer yang batal.`}>
                  <SegmentedChoice label="Siapa yang membatalkan?" options={SIDES} value={side} onChange={setSide} />
                </LabeledField>
              )}
              {isDecided && <MoneySummary rows={[['Uang yang sudah masuk', received], ...(forfeited > 0 ? [['DP hangus', forfeited] as [string, number]] : [])]} total={['Harus dikembalikan', refund]} />}
            </>
          )
        }
      >
        {isDecided && refund > 0 && (
          <LabeledField label="Bukti pengembalian" hint="Pesanan belum lunas, jadi belum dihitung sebagai penjualan dan tidak perlu Return.">
            <AttachmentUpload value={proof} onChange={setProof} onPreview={setPreview} />
          </LabeledField>
        )}
        {forfeited > 0 && <InfoNote title="DP hangus bukan penjualan">{formatRupiahWithPrefix(forfeited)} tampil sendiri di Dashboard sebagai DP Hangus.</InfoNote>}
      </ReasonForm>
      <AttachmentPreviewModal attachment={preview} title="Bukti pengembalian" onClose={() => setPreview(null)} />
    </>
  )
}
