import TextField from '@mui/material/TextField'
import { Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { getApiErrorMessage } from '../../lib/apiError'
import { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import PanelButton from '../global/PanelButton'

type Step<T> = { mutate: (input: T) => void; reset: () => void; isPending: boolean; error: unknown }

type ApprovalFormProps = {
  approve: Step<{ name: string; account?: string }>
  change: Step<{ name: string; note: string }>
  /** Asked only when money is sent to whoever answers */
  needsAccount: boolean
  accountLabel: string
  notePlaceholder: string
}

/** Agree, or say what should be different. Both are kept with the name that is filled in */
export function ApprovalForm({ approve, change, needsAccount, accountLabel, notePlaceholder }: ApprovalFormProps) {
  const [isChanging, setIsChanging] = useState(false)
  const [name, setName] = useState('')
  const [account, setAccount] = useState('')
  const [note, setNote] = useState('')
  const [isChecked, setIsChecked] = useState(false)

  const asksAccount = needsAccount && !isChanging
  const missing = {
    name: name.trim() ? undefined : 'Nama wajib diisi',
    account: !asksAccount || account.trim() ? undefined : 'Rekening wajib diisi',
    note: !isChanging || note.trim() ? undefined : 'Tulis yang ingin diubah',
  }
  const problems = isChecked ? missing : { name: undefined, account: undefined, note: undefined }
  const isPending = approve.isPending || change.isPending
  const error = isChanging ? change.error : approve.error

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setIsChecked(true)
    if (missing.name || missing.account || missing.note) return
    if (isChanging) change.mutate({ name: name.trim(), note: note.trim() })
    else approve.mutate({ name: name.trim(), ...(asksAccount && { account: account.trim() }) })
  }

  const toggle = () => {
    setIsChanging(!isChanging)
    setIsChecked(false)
    approve.reset()
    change.reset()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 rounded-2xl border border-[#4e5bd6] bg-white p-4 sm:p-6">
      <LabeledField label="Nama Anda" error={problems.name}>
        <TextField value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" error={Boolean(problems.name)} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 100, 'aria-label': 'Nama Anda' } }} />
      </LabeledField>
      {asksAccount && (
        <LabeledField label={accountLabel} error={problems.account} hint="Nama bank, nomor rekening, dan nama pemiliknya.">
          <TextField value={account} onChange={(event) => setAccount(event.target.value)} placeholder="Contoh: BCA 1234567890 a.n. Rina" error={Boolean(problems.account)} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 150, 'aria-label': accountLabel } }} />
        </LabeledField>
      )}
      {isChanging && (
        <LabeledField label="Maunya bagaimana?" error={problems.note}>
          <TextField value={note} onChange={(event) => setNote(event.target.value)} placeholder={notePlaceholder} multiline minRows={3} error={Boolean(problems.note)} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 300, 'aria-label': 'Maunya bagaimana?' } }} />
        </LabeledField>
      )}
      <FormErrorMessage message={error ? getApiErrorMessage(error, 'Gagal dikirim. Silakan coba lagi.') : null} />
      <div className="flex">
        <PanelButton type="submit" disabled={isPending} icon={isChanging ? undefined : <Check size={18} />}>
          {isPending ? 'Mengirim...' : isChanging ? 'Kirim Permintaan' : 'Saya Setuju'}
        </PanelButton>
      </div>
      <div className="flex">
        <PanelButton isOutlined onClick={toggle} disabled={isPending}>
          {isChanging ? 'Kembali' : 'Minta Diubah'}
        </PanelButton>
      </div>
    </form>
  )
}
