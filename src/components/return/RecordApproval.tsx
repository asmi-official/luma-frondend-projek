import TextField from '@mui/material/TextField'
import type { UseMutationResult } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import type { RecordApprovalPayload } from '../../api/returnApproval'
import type { ReturnDocument } from '../../api/returnOrder'
import { applyFieldErrors } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import { needsAccount, type ReturnParty } from './returnParty'

type RecordApprovalProps<T extends ReturnDocument> = { order: T; party: ReturnParty; send: UseMutationResult<T, Error, RecordApprovalPayload>; onClose: () => void }

type Problems = { name?: string; account?: string; proof?: string; root?: string }

/** For an approval by chat, phone or in person. The proof takes the place of their own tap on the link */
export function RecordApproval<T extends ReturnDocument>({ order, party, send, onClose }: RecordApprovalProps<T>) {
  const [name, setName] = useState('')
  const [account, setAccount] = useState('')
  const [proof, setProof] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const [problems, setProblems] = useState<Problems>({})
  const role = party.role.toLowerCase()
  const asksAccount = needsAccount(order, party)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const found: Problems = {
      ...(!name.trim() && { name: 'Nama yang menyetujui wajib diisi' }),
      ...(asksAccount && !account.trim() && { account: 'Rekening untuk uang kembali wajib diisi' }),
      ...(!proof?.file && { proof: 'Bukti persetujuan wajib diunggah' }),
    }
    setProblems(found)
    if (Object.keys(found).length > 0) return
    send.mutate(
      { id: order.id, name: name.trim(), proof: proof!.file!, ...(asksAccount && { account: account.trim() }) },
      {
        onSuccess: onClose,
        onError: (error) => {
          const root = applyFieldErrors(error, (field, message) => {
            if (field !== 'name' && field !== 'account' && field !== 'proof') return false
            setProblems((current) => ({ ...current, [field]: message }))
            return true
          })
          if (root) setProblems((current) => ({ ...current, root }))
        },
      },
    )
  }

  return (
    <FormDrawer open onClose={onClose} title={`Catat Persetujuan ${party.role}`} width={520} onSubmit={handleSubmit} submitLabel={send.isPending ? 'Menyimpan...' : 'Jadikan Resmi'} isSaving={send.isPending}>
      <FormErrorMessage message={problems.root ?? null} />
      <p className="text-[13px] text-[#6a7789]">{order.return_no}</p>
      <InfoNote>Dipakai kalau {role} setuju lewat chat, telepon, atau bertemu langsung. Tanpa bukti, return tidak bisa jadi resmi.</InfoNote>
      <LabeledField label="Nama yang menyetujui" error={problems.name}>
        <TextField value={name} onChange={(event) => setName(event.target.value)} placeholder={`Nama orangnya di pihak ${role}`} error={Boolean(problems.name)} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 100, 'aria-label': 'Nama yang menyetujui' } }} />
      </LabeledField>
      {asksAccount && (
        <LabeledField label="Rekening untuk uang kembali" error={problems.account}>
          <TextField value={account} onChange={(event) => setAccount(event.target.value)} placeholder="Contoh: BCA 1234567890 a.n. Rina" error={Boolean(problems.account)} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 150, 'aria-label': 'Rekening untuk uang kembali' } }} />
        </LabeledField>
      )}
      <LabeledField label="Bukti persetujuan" error={problems.proof} hint="Tangkapan layar chat atau foto surat bertanda tangan.">
        <AttachmentUpload value={proof} onChange={setProof} onPreview={setPreview} />
      </LabeledField>
      <AttachmentPreviewModal attachment={preview} title="Bukti persetujuan" onClose={() => setPreview(null)} />
    </FormDrawer>
  )
}
