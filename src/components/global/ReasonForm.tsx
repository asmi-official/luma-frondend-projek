import TextField from '@mui/material/TextField'
import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent, type ReactNode } from 'react'
import { getApiErrorMessage } from '../../lib/apiError'
import DialogActions from './DialogActions'
import DialogPanel from './DialogPanel'
import FieldLabel from './FieldLabel'
import { FormErrorMessage } from './FormDrawer'
import { dialogInputSx } from './inputStyles'

const FORM_ID = 'reason-form'
const REASON_MAX_LENGTH = 200

type ReasonFormProps = {
  title: string
  subtitle: string
  submitLabel: string
  placeholder: string
  /** Who reads the reason, or what happens to it */
  hint: string
  /** The popup closes when it succeeds */
  onSend: (reason: string) => Promise<unknown>
  onClose: () => void
  /** What else this step needs, below the reason */
  children?: ReactNode
  /** Something in `children` is still missing */
  isIncomplete?: boolean
}

/** Popup for a step that is only possible with a reason */
export default function ReasonForm({ title, subtitle, submitLabel, placeholder, hint, onSend, onClose, children, isIncomplete = false }: ReasonFormProps) {
  const [reason, setReason] = useState('')
  const send = useMutation({ mutationFn: onSend, onSuccess: onClose })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (reason.trim() && !isIncomplete) send.mutate(reason.trim())
  }

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={460}
      title={title}
      subtitle={subtitle}
      footer={<DialogActions formId={FORM_ID} submitLabel={submitLabel} pendingLabel="Menyimpan..." isPending={send.isPending} isDisabled={!reason.trim() || isIncomplete} isDanger onCancel={onClose} />}
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 sm:px-7 sm:py-5">
        <FormErrorMessage message={send.isError ? getApiErrorMessage(send.error, 'Gagal disimpan. Silakan coba lagi.') : null} />
        <div className="flex flex-col gap-2">
          <FieldLabel required hint={hint}>
            Alasan
          </FieldLabel>
          <TextField
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder={placeholder}
            multiline
            minRows={2}
            autoFocus
            fullWidth
            sx={dialogInputSx}
            slotProps={{ htmlInput: { maxLength: REASON_MAX_LENGTH, 'aria-label': 'Alasan' } }}
          />
        </div>
        {children}
      </form>
    </DialogPanel>
  )
}
