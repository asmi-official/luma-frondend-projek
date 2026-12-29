import { useState } from 'react'
import { refundExcess, type SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { useDeliveryAction } from '../delivery-order/useDeliveryAction'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import EvidencePhoto from '../global/EvidencePhoto'
import { FormErrorMessage } from '../global/FormDrawer'
import LabeledField from '../global/LabeledField'
import MoneySummary from '../global/MoneySummary'
import PanelButton from '../global/PanelButton'
import { formatDay } from '../toko/orderStatus'

type CustomerRefundProps = { order: SalesOrder; onUpdated: (order: SalesOrder) => void }

/** Money of the customer that is not for this order, until the proof is there that it went back */
export function CustomerRefund({ order, onUpdated }: CustomerRefundProps) {
  const amount = Number(order.refund_due)
  const forfeited = Number(order.deposit_forfeited ?? 0)
  return (
    <section className={`flex flex-col gap-4 rounded-xl border p-4 ${order.refunded_at ? 'border-[#ebedf1]' : 'border-[#4e5bd6]'}`}>
      <h3 className="text-sm font-semibold text-[#20242d]">{order.status === 'cancelled' ? 'Uang customer dikembalikan' : 'Kelebihan transfer'}</h3>
      <MoneySummary
        rows={[['Tagihan', order.bill.payable], ['Uang yang masuk', order.bill.transferred], ...(forfeited > 0 ? [['DP hangus', forfeited] as [string, number]] : [])]}
        total={[order.refunded_at ? 'Sudah dikembalikan' : 'Harus dikembalikan', amount]}
      />
      {order.refunded_at ? (
        <>
          <EvidencePhoto url={order.refund_proof_url!} title="Bukti pengembalian" />
          <p className="text-[13px] text-[#6a7789]">
            Dicatat {order.refunded_by}, {formatDay(order.refunded_at)}
          </p>
        </>
      ) : (
        <RefundProof order={order} onUpdated={onUpdated} />
      )}
    </section>
  )
}

function RefundProof({ order, onUpdated }: CustomerRefundProps) {
  const [proof, setProof] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const refund = useDeliveryAction(refundExcess, onUpdated)
  return (
    <>
      <LabeledField label="Bukti pengembalian" hint="Transfernya Anda lakukan sendiri. Kelebihan ini bukan penjualan, dan pengiriman tidak perlu menunggunya.">
        <AttachmentUpload value={proof} onChange={setProof} onPreview={setPreview} />
      </LabeledField>
      <FormErrorMessage message={refund.isError ? getApiErrorMessage(refund.error, 'Gagal disimpan. Silakan coba lagi.') : null} />
      <div className="flex">
        <PanelButton disabled={!proof?.file || refund.isPending} onClick={() => proof?.file && refund.mutate({ id: order.id, proof: proof.file })}>
          {refund.isPending ? 'Menyimpan...' : 'Simpan, Sudah Dikembalikan'}
        </PanelButton>
      </div>
      <AttachmentPreviewModal attachment={preview} title="Bukti pengembalian" onClose={() => setPreview(null)} />
    </>
  )
}
