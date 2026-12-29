import type { UseMutationResult } from '@tanstack/react-query'
import { useState, type FormEvent, type ReactNode } from 'react'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import FieldLabel from '../global/FieldLabel'
import { FormErrorMessage } from '../global/FormDrawer'
import RupiahInput from '../global/RupiahInput'

export type RefundValues = { amount: number; proof: File }

type RefundFormProps = {
  formId: string
  /** The damaged goods at the price they were bought for, together the most that can go back */
  lines: { id: string; name: string; unit: string; quantity: number; price: number }[]
  amountLabel: string
  proofLabel: string
  /** What happens once it is saved */
  describe: (amount: string) => ReactNode
  send: UseMutationResult<unknown, Error, RefundValues>
}

/** The money that went back and its proof, which finishes the return. The button is in the footer of the drawer */
export function RefundForm({ formId, lines, amountLabel, proofLabel, describe, send }: RefundFormProps) {
  const value = Math.round(lines.reduce((sum, { quantity, price }) => sum + quantity * price, 0))
  const [amount, setAmount] = useState<number | null>(value)
  const [proof, setProof] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!amount) return setProblem(`${amountLabel} wajib diisi`)
    if (amount > value) return setProblem(`Maksimal ${formatRupiahWithPrefix(value)}, sesuai harga barangnya`)
    if (!proof?.file) return setProblem(`${proofLabel} wajib diunggah`)
    setProblem(null)
    send.mutate({ amount, proof: proof.file })
  }

  return (
    <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-5">
      <section className="flex flex-col gap-4 rounded-xl border border-[#4e5bd6] p-4">
        <ul className="flex flex-col gap-1.5 text-[13px] leading-[1.5]">
          {lines.map(({ id, name, unit, quantity, price }) => (
            <li key={id} className="flex justify-between gap-4">
              <span className="min-w-0 break-words text-[#6a7789]">
                {name}, {formatQuantity(quantity)} {unit} x {formatRupiahWithPrefix(price)}
              </span>
              <span className="shrink-0 font-semibold text-[#20242d]">{formatRupiahWithPrefix(Math.round(quantity * price))}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-2">
          <FieldLabel required>{amountLabel}</FieldLabel>
          <RupiahInput label={amountLabel} placeholder="0" value={amount} onChange={setAmount} />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel required>{proofLabel}</FieldLabel>
          <AttachmentUpload value={proof} onChange={setProof} onPreview={setPreview} />
        </div>
      </section>
      <p className="rounded-lg bg-[#f6f7fe] px-3 py-2.5 text-[13px] leading-[1.5] text-[#4d5057]">
        {describe(formatRupiahWithPrefix(amount ?? 0))}
      </p>
      <FormErrorMessage message={problem ?? (send.isError ? getApiErrorMessage(send.error, 'Gagal disimpan. Silakan coba lagi.') : null)} />
      <AttachmentPreviewModal attachment={preview} title={proofLabel} onClose={() => setPreview(null)} />
    </form>
  )
}
