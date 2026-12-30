import { useState, type FormEvent } from 'react'
import type { DebitNoteDetail } from '../../api/debitNote'
import type { Deduction } from '../../api/debt'
import { payPurchaseOrder, type PurchaseOrder } from '../../api/purchaseOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatShortMonthDate } from '../../utils/date'
import { toIsoDate } from '../../utils/period'
import { billRows } from '../debts/payable'
import { SettledNotes } from '../debts/SettledNotes'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import CopyButton from '../global/CopyButton'
import DateTimeInput from '../global/DateTimeInput'
import FactList from '../global/FactList'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import MoneySummary from '../global/MoneySummary'
import { usePurchaseAction } from './usePurchaseAction'

type PayPurchaseOrderProps = {
  order: PurchaseOrder
  deductions: Deduction[]
  /** Debit notes that were just taken off this bill */
  settled: DebitNoteDetail[]
  onClose: () => void
}

/** The full amount, the deposit, or what is left after it. The transfer is made outside Luma, so its proof is required */
export function PayPurchaseOrder({ order, deductions, settled, onClose }: PayPurchaseOrderProps) {
  const { paid, remaining, due_now } = order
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
    <FormDrawer open onClose={onClose} title="Bayar Hutang" width={520} onSubmit={handleSubmit} submitLabel={pay.isPending ? 'Menyimpan...' : `Bayar ${formatRupiahWithPrefix(due_now)}`} isSaving={pay.isPending}>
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
      <MoneySummary title="Kenapa sisanya segini?" rows={billRows({ order, deductions })} total={['Sisa hutang', remaining]} />
      {kind === 'DP' && <FactList facts={[['DP yang dibayar', formatRupiahWithPrefix(due_now)]]} />}
      <SettledNotes notes={settled} />
      <LabeledField label="Tanggal Bayar" error={paidDate ? undefined : 'Tanggal bayar wajib diisi'}>
        <DateTimeInput type="date" value={paidDate} onChange={setPaidDate} max={today} placeholder="Pilih tanggal bayar" formatValue={formatShortMonthDate} />
      </LabeledField>
      <LabeledField label="Bukti transfer" error={isProofMissing && !proof ? 'Bukti transfer wajib diunggah' : undefined}>
        <AttachmentUpload value={proof} onChange={setProof} onPreview={setPreview} />
      </LabeledField>
      {kind === 'DP' && <InfoNote title={`Masuk Pengeluaran ${formatRupiahWithPrefix(due_now)}`}>Sisanya {formatRupiahWithPrefix(after)} baru masuk Pengeluaran saat dibayar.</InfoNote>}
      {settled.some(({ status }) => status === 'paid') && <InfoNote title="Tidak perlu pindah menu">Di menu Debit & Credit Note, statusnya ikut jadi Lunas.</InfoNote>}
      <InfoNote>
        Transfernya kamu lakukan sendiri dari rekening usaha. Setelah disimpan, tercatat di <b>Pengeluaran</b> dan buktinya langsung dikirim ke WhatsApp supplier. {kind === 'DP' ? 'DP-nya selesai' : <>PO jadi <b>Lunas</b></>} setelah supplier memastikan uangnya diterima, atau otomatis setelah 3 hari tanpa jawaban.
      </InfoNote>
      <AttachmentPreviewModal attachment={preview} title="Bukti transfer" onClose={() => setPreview(null)} />
    </FormDrawer>
  )
}
