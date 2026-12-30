import type { UseMutationResult } from '@tanstack/react-query'
import { useState, type FormEvent, type ReactNode } from 'react'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import CopyButton from '../global/CopyButton'
import FieldLabel from '../global/FieldLabel'
import { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import { accountNumberOf } from './returnGoods'

type RefundFormProps = {
  formId: string
  /** Agreed on by both sides, so it can not be changed here */
  amount: number
  amountLabel: string
  /** Where the money goes */
  account: string | null
  proofLabel: string
  /** What happens once it is saved */
  children: ReactNode
  send: UseMutationResult<unknown, Error, File>
}

/** The proof that the agreed money went back, which finishes the return. The button is in the footer of the drawer */
export function RefundForm({ formId, amount, amountLabel, account, proofLabel, children, send }: RefundFormProps) {
  const [proof, setProof] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const [isMissing, setIsMissing] = useState(false)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setIsMissing(!proof?.file)
    if (proof?.file) send.mutate(proof.file)
  }

  return (
    <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-5">
      <section className="flex flex-col gap-4 rounded-xl border border-[#4e5bd6] p-4">
        <p className="flex justify-between gap-3 text-[15px] font-semibold text-[#20242d]">
          <span>{amountLabel}</span>
          <span className="shrink-0">{formatRupiahWithPrefix(amount)}</span>
        </p>
        {account && (
          <div className="flex items-center justify-between gap-3 text-[13px] leading-[1.5]">
            <span className="min-w-0 break-words text-[#20242d]">{account}</span>
            {accountNumberOf(account) && <CopyButton value={accountNumberOf(account)} label="nomor rekening" />}
          </div>
        )}
        <div className="flex flex-col gap-2">
          <FieldLabel required>{proofLabel}</FieldLabel>
          <AttachmentUpload value={proof} onChange={setProof} onPreview={setPreview} />
        </div>
      </section>
      <InfoNote>{children}</InfoNote>
      <FormErrorMessage message={isMissing ? `${proofLabel} wajib diunggah` : send.isError ? getApiErrorMessage(send.error, 'Gagal disimpan. Silakan coba lagi.') : null} />
      <AttachmentPreviewModal attachment={preview} title={proofLabel} onClose={() => setPreview(null)} />
    </form>
  )
}
