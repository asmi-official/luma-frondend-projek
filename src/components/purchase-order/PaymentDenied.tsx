import { Send } from 'lucide-react'
import { useState } from 'react'
import { resendPayment, type PurchaseOrder, type PurchasePayment } from '../../api/purchaseOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import DrawerPanel from '../global/DrawerPanel'
import FactList from '../global/FactList'
import { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import PanelButton from '../global/PanelButton'
import { formatDay } from '../toko/orderStatus'
import { DeniedNote } from './DeniedNote'
import { usePurchaseAction } from './usePurchaseAction'

type PaymentDeniedProps = { order: PurchaseOrder; payment: PurchasePayment; onCancel: () => void; onClose: () => void }

/** The supplier did not see the money: ask them to look again, or take the payment back */
export function PaymentDenied({ order, payment, onCancel, onClose }: PaymentDeniedProps) {
  const [proof, setProof] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const resend = usePurchaseAction(resendPayment, onClose)

  return (
    <DrawerPanel
      open
      onClose={onClose}
      title="Uang belum diterima"
      description={`${order.po_no}, ${order.supplier_name}`}
      footer={
        <>
          <button type="button" onClick={onCancel} className="h-11 min-w-0 flex-1 rounded-xl border border-[#f2c7ce] px-2 text-sm font-semibold text-[#d1293d] hover:bg-[#fdedef]">
            Batalkan Pembayaran
          </button>
          <PanelButton icon={<Send size={18} />} disabled={resend.isPending} onClick={() => resend.mutate({ id: order.id, paymentId: payment.id, proof: proof?.file })}>
            {resend.isPending ? 'Mengirim...' : 'Kirim Bukti Lagi'}
          </PanelButton>
        </>
      }
    >
      <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
        <FormErrorMessage message={resend.isError ? getApiErrorMessage(resend.error, 'Bukti gagal dikirim. Silakan coba lagi.') : null} />
        <DeniedNote payment={payment} />
        <FactList
          facts={[
            ['Nominal', formatRupiahWithPrefix(payment.amount)],
            ['Tanggal transfer', formatDay(payment.paid_date)],
            ['Rekening tujuan', `${order.bank_name} ${order.bank_account_no}`],
          ]}
        />
        <InfoNote title="Uangnya memang sudah keluar">Pilih Kirim Bukti Lagi. Supplier diminta mengecek ulang, dan kali ini tidak ditutup otomatis.</InfoNote>
        <LabeledField label="Bukti yang lebih jelas (opsional)" isOptional>
          <AttachmentUpload value={proof} onChange={setProof} onPreview={setPreview} />
        </LabeledField>
        <InfoNote title="Transfernya gagal atau salah rekening">Pilih Batalkan Pembayaran dan isi alasannya. PO kembali belum dibayar, dan catatannya di Pengeluaran ikut dibalik.</InfoNote>
      </div>
      <AttachmentPreviewModal attachment={preview} title="Bukti transfer" onClose={() => setPreview(null)} />
    </DrawerPanel>
  )
}
