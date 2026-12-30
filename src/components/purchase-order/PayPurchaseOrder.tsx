import { useState, type FormEvent } from 'react'
import { payPurchaseOrder, type PurchaseOrder } from '../../api/purchaseOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatShortMonthDate } from '../../utils/date'
import { toIsoDate } from '../../utils/period'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import CopyButton from '../global/CopyButton'
import DateTimeInput from '../global/DateTimeInput'
import FactList from '../global/FactList'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import { usePurchaseAction } from './usePurchaseAction'

/** The full amount, the deposit, or what is left after it. The transfer is made outside Luma, so its proof is required */
export function PayPurchaseOrder({ order, onClose }: { order: PurchaseOrder; onClose: () => void }) {
  const { payable, paid, remaining, due_now } = order
  const after = remaining - due_now
  // A deposit, the rest of it, or everything at once
  const kind = after > 0 ? 'DP' : paid > 0 ? 'Sisa' : null
  const today = toIsoDate(new Date())
  const [paidDate, setPaidDate] = useState(today)
  const [proof, setProof] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const [isProofMissing, setIsProofMissing] = useState(false)
  const pay = usePurchaseAction(payPurchaseOrder, onClose)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setIsProofMissing(!proof?.file)
    if (proof?.file && paidDate) pay.mutate({ id: order.id, amount: due_now, paid_date: paidDate, proof: proof.file })
  }

  return (
    <FormDrawer open onClose={onClose} title={kind ? `Bayar ${kind}` : 'Bayar PO'} width={520} onSubmit={handleSubmit} submitLabel={pay.isPending ? 'Menyimpan...' : kind === 'DP' ? 'Simpan, DP Dibayar' : 'Simpan Pembayaran'} isSaving={pay.isPending}>
      <FormErrorMessage message={pay.isError ? getApiErrorMessage(pay.error, 'Gagal disimpan. Silakan coba lagi.') : null} />
      <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">
        {order.po_no}, {order.supplier_name}
      </p>
      <div className="flex w-full flex-col gap-2 rounded-xl border border-[#ebedf1] p-3.5 text-[13px] leading-[1.5]">
        <p className="text-[#6a7789]">Transfer ke rekening supplier</p>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 break-words">
            <p className="text-[17px] font-semibold text-[#20242d]">
              {order.bank_name} {order.bank_account_no}
            </p>
            <p className="text-[#6a7789]">a.n. {order.bank_account_name}</p>
          </div>
          <CopyButton value={order.bank_account_no} label="nomor rekening" />
        </div>
      </div>
      <div className="w-full">
        <FactList
          facts={[
            ...(order.closed_at ? [['Total dipesan', formatRupiahWithPrefix(order.total)] as [string, string]] : []),
            [order.closed_at ? 'Tagihan, sesuai yang datang' : 'Total PO', formatRupiahWithPrefix(payable + Number(order.credit_amount))],
            ...(Number(order.credit_amount) > 0 ? [['Dipotong return atau klaim', formatRupiahWithPrefix(Number(order.credit_amount))] as [string, string]] : []),
            ...(paid > 0 ? [['Sudah dibayar', formatRupiahWithPrefix(paid)] as [string, string]] : []),
            [kind === 'DP' ? 'DP yang dibayar' : kind ? 'Sisa yang dibayar' : 'Yang dibayar', formatRupiahWithPrefix(due_now)],
          ]}
        />
      </div>
      <LabeledField label="Tanggal Bayar" error={paidDate ? undefined : 'Tanggal bayar wajib diisi'}>
        <DateTimeInput type="date" value={paidDate} onChange={setPaidDate} max={today} placeholder="Pilih tanggal bayar" formatValue={formatShortMonthDate} />
      </LabeledField>
      <LabeledField label="Bukti transfer" error={isProofMissing && !proof ? 'Bukti transfer wajib diunggah' : undefined}>
        <AttachmentUpload value={proof} onChange={setProof} onPreview={setPreview} />
      </LabeledField>
      {kind === 'DP' && <InfoNote title={`Masuk Pengeluaran ${formatRupiahWithPrefix(due_now)}`}>Sisanya {formatRupiahWithPrefix(after)} baru masuk Pengeluaran saat dibayar.</InfoNote>}
      <InfoNote>
        Transfernya Anda lakukan sendiri dari rekening usaha. Setelah disimpan, tercatat di <b>Pengeluaran</b> dan buktinya langsung dikirim ke WhatsApp supplier. {kind === 'DP' ? 'DP-nya selesai' : <>PO jadi <b>Lunas</b></>} setelah supplier memastikan uangnya diterima, atau otomatis setelah 3 hari tanpa jawaban.
      </InfoNote>
      <AttachmentPreviewModal attachment={preview} title="Bukti transfer" onClose={() => setPreview(null)} />
    </FormDrawer>
  )
}
