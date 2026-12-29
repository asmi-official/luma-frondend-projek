import { useState, type FormEvent } from 'react'
import { refundReturn, type ReturnOrder } from '../../api/returnOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import FieldLabel from '../global/FieldLabel'
import { FormErrorMessage } from '../global/FormDrawer'
import RupiahInput from '../global/RupiahInput'
import { returnValue } from './returnStatus'
import { useReturnAction } from './useReturnAction'

type RefundFormProps = { order: ReturnOrder; formId: string; onPendingChange: (isPending: boolean) => void }

/** The money that went back and its proof, which finishes the return. The button is in the footer of the drawer */
export function RefundForm({ order, formId, onPendingChange }: RefundFormProps) {
  const value = returnValue(order)
  const [amount, setAmount] = useState<number | null>(value)
  const [proof, setProof] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const refund = useReturnAction(refundReturn)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!amount) return setProblem('Uang yang dikembalikan wajib diisi')
    if (amount > value) return setProblem(`Maksimal ${formatRupiahWithPrefix(value)}, sesuai harga barangnya`)
    if (!proof?.file) return setProblem('Bukti transfer wajib diunggah')
    setProblem(null)
    onPendingChange(true)
    refund.mutate({ id: order.id, amount, proof: proof.file }, { onSettled: () => onPendingChange(false) })
  }

  return (
    <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-5">
      <section className="flex flex-col gap-4 rounded-xl border border-[#4e5bd6] p-4">
        <ul className="flex flex-col gap-1.5 text-[13px] leading-[1.5]">
          {order.items.map(({ id, quantity, sales_order_item: { product_name, unit, price } }) => (
            <li key={id} className="flex justify-between gap-4">
              <span className="min-w-0 break-words text-[#6a7789]">
                {product_name}, {formatNumber(quantity)} {unit} x {formatRupiahWithPrefix(Number(price))}
              </span>
              <span className="shrink-0 font-semibold text-[#20242d]">{formatRupiahWithPrefix(quantity * Number(price))}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-2">
          <FieldLabel required>Uang yang dikembalikan</FieldLabel>
          <RupiahInput label="Uang yang dikembalikan" placeholder="0" value={amount} onChange={setAmount} />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel required>Bukti transfer</FieldLabel>
          <AttachmentUpload value={proof} onChange={setProof} onPreview={setPreview} />
        </div>
      </section>
      <p className="rounded-lg bg-[#f6f7fe] px-3 py-2.5 text-[13px] leading-[1.5] text-[#4d5057]">
        Setelah disimpan, return selesai dan penjualan di laporan berkurang <b>{formatRupiahWithPrefix(amount ?? 0)}</b>. Transfernya Anda lakukan sendiri dari rekening usaha.
      </p>
      <FormErrorMessage message={problem ?? (refund.isError ? getApiErrorMessage(refund.error, 'Gagal disimpan. Silakan coba lagi.') : null)} />
      <AttachmentPreviewModal attachment={preview} title="Bukti transfer" onClose={() => setPreview(null)} />
    </form>
  )
}
