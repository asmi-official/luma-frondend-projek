import { useState } from 'react'
import { cancelPurchaseOrder, closePurchaseOrder, type PurchaseOrder } from '../../api/purchaseOrder'
import type { Attachment } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import LabeledField from '../global/LabeledField'
import ReasonForm from '../global/ReasonForm'
import { usePurchaseAction } from './usePurchaseAction'

const KINDS = {
  cancel: {
    title: 'Batalkan PO Ini?',
    submit: 'Ya, Batalkan',
    placeholder: 'Contoh: harganya salah isi',
    hint: 'Tersimpan bersama PO ini dan tidak bisa dihapus. Kabari juga supplier-nya, karena PDF-nya sudah dikirim.',
    send: cancelPurchaseOrder,
  },
  close: {
    title: 'Sisanya Tidak Dikirim?',
    submit: 'Ya, Tutup Sisanya',
    placeholder: 'Contoh: stok supplier habis',
    hint: 'PO selesai diterima dengan barang yang sudah datang, dan yang dibayar hanya barang itu.',
    send: closePurchaseOrder,
  },
}

type StopPurchaseOrderProps = { kind: keyof typeof KINDS; order: PurchaseOrder; onClose: () => void }

/** An issued order is never deleted: it ends with a reason, and with proof of the money when it was paid */
export function StopPurchaseOrder({ kind, order, onClose }: StopPurchaseOrderProps) {
  const { title, submit, placeholder, hint, send } = KINDS[kind]
  const [proof, setProof] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const stop = usePurchaseAction(send)
  // Returns that lowered the debt also lower what the received goods cost
  const refund = order.paid > 0 ? order.paid + (order.paid_at ? 0 : Number(order.credit_amount)) - order.received_value : 0

  return (
    <>
      <ReasonForm
        title={title}
        subtitle={order.po_no}
        submitLabel={submit}
        placeholder={placeholder}
        hint={hint}
        isIncomplete={refund > 0 && !proof?.file}
        onSend={(reason) => stop.mutateAsync({ id: order.id, reason, proof: proof?.file })}
        onClose={onClose}
      >
        {refund > 0 && (
          <LabeledField label="Bukti uang kembali dari supplier" hint={`Yang dibayar lebih dari barang yang datang, jadi ${formatRupiahWithPrefix(refund)} harus kembali dulu. Pengeluaran berkurang sebesar itu.`}>
            <AttachmentUpload value={proof} onChange={setProof} onPreview={setPreview} />
          </LabeledField>
        )}
      </ReasonForm>
      <AttachmentPreviewModal attachment={preview} title="Bukti uang kembali" onClose={() => setPreview(null)} />
    </>
  )
}
