import { Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { FormErrorMessage } from '../global/FormDrawer'
import { PUBLIC_INPUT, PUBLIC_PRIMARY, PUBLIC_SECONDARY } from './documentStyle'

type AgreementFormProps = {
  /** Who was asked, which is usually who answers */
  contact: string
  /** An example of what somebody may want different */
  placeholder: string
  maxLength?: number
  error: string | null
  isPending: boolean
  /** `change` is null when they agree */
  onAnswer: (answer: { name: string; change: string | null }) => Promise<unknown>
}

/** The other party agrees to a document, or says what has to be different */
export function AgreementForm({ contact, placeholder, maxLength = 300, error, isPending, onAnswer }: AgreementFormProps) {
  const [name, setName] = useState(contact)
  const [change, setChange] = useState('')
  const [isChanging, setIsChanging] = useState(false)
  const isIncomplete = !name.trim() || (isChanging && !change.trim())

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (isIncomplete) return
    onAnswer({ name: name.trim(), change: isChanging ? change.trim() : null }).then(
      () => setIsChanging(false),
      // Shown through `error`
      () => undefined,
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-[#4e5bd6] bg-white p-4 sm:p-6">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-[#20242d]">
        Nama Anda
        <input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} autoComplete="name" className={`${PUBLIC_INPUT} h-12`} />
      </label>
      {isChanging && (
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[#20242d]">
          Yang perlu diubah
          <textarea value={change} onChange={(event) => setChange(event.target.value)} maxLength={maxLength} rows={3} autoFocus placeholder={placeholder} className={`${PUBLIC_INPUT} py-3`} />
        </label>
      )}
      <FormErrorMessage message={error} />
      <button type="submit" disabled={isIncomplete || isPending} className={PUBLIC_PRIMARY}>
        {!isChanging && <Check size={18} />}
        {isPending ? 'Mengirim...' : isChanging ? 'Kirim Permintaan' : 'Saya Setuju'}
      </button>
      <button type="button" disabled={isPending} onClick={() => setIsChanging(!isChanging)} className={PUBLIC_SECONDARY}>
        {isChanging ? 'Kembali' : 'Minta Diubah'}
      </button>
    </form>
  )
}
