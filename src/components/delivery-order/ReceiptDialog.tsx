import TextField from '@mui/material/TextField'
import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent, type ReactNode } from 'react'
import type { DeliveryOrder, HandoverPayload } from '../../api/deliveryOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import DialogActions from '../global/DialogActions'
import DialogPanel from '../global/DialogPanel'
import { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import type { DeliverySource } from './deliveryProgress'
import { describeAmounts, everythingReceived, receiptProblem, sentLines, type Outcomes } from './handover'
import { OutcomeFields } from './OutcomeFields'

const FORM_ID = 'delivery-receipt'

type ReceiptDialogProps = {
  order: DeliverySource
  delivery: DeliveryOrder
  /** The photo of the signed note, and what to look at */
  children: ReactNode
  onSend: (handover: HandoverPayload) => Promise<unknown>
  onClose: () => void
}

/** The photo next to what was sent, because less may have arrived than the note says */
export function ReceiptDialog({ order, delivery, children, onSend, onClose }: ReceiptDialogProps) {
  const lines = sentLines(delivery, order)
  const [outcomes, setOutcomes] = useState<Outcomes | null>(null)
  const [reason, setReason] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const send = useMutation({ mutationFn: onSend, onSuccess: onClose })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!outcomes) return send.mutate({})
    const found = receiptProblem(lines, outcomes) ?? (reason.trim() ? null : 'Alasan wajib diisi')
    setProblem(found)
    if (!found) send.mutate({ items: lines.map(({ id }) => ({ item_id: id, ...outcomes[id] })), reason: reason.trim() })
  }

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={480}
      title="Cek Penerimaan"
      subtitle={delivery.do_no}
      footer={<DialogActions formId={FORM_ID} submitLabel="DO Selesai" pendingLabel="Menyimpan..." isPending={send.isPending} onCancel={onClose} />}
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 sm:px-7 sm:py-5">
        {children}
        <OutcomeFields kind="receipt" lines={lines} value={outcomes} initial={everythingReceived(lines)} onChange={setOutcomes} />
        {outcomes && (
          <>
            <LabeledField label="Alasan">
              <TextField
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Contoh: 6 botol pecah di jalan"
                fullWidth
                sx={dialogInputSx}
                slotProps={{ htmlInput: { maxLength: 200, 'aria-label': 'Alasan' } }}
              />
            </LabeledField>
            <ShortageNote lines={lines} outcomes={outcomes} isReplacement={delivery.return_order_id !== null} />
          </>
        )}
        <FormErrorMessage message={problem ?? (send.isError ? getApiErrorMessage(send.error, 'Gagal disimpan. Silakan coba lagi.') : null)} />
      </form>
    </DialogPanel>
  )
}

function ShortageNote({ lines, outcomes, isReplacement }: { lines: ReturnType<typeof sentLines>; outcomes: Outcomes; isReplacement: boolean }) {
  const missing = describeAmounts(lines, (id) => lines.find((line) => line.id === id)!.sent - outcomes[id].received)
  const returned = describeAmounts(lines, (id) => outcomes[id].returned)
  if (!missing) return null
  return (
    <InfoNote title="Setelah disimpan">
      {returned && `Stok bertambah ${returned}. `}
      Kekurangan {missing} masuk lagi ke sisa yang harus dikirim{isReplacement ? ' sebagai pengganti' : ''}.
    </InfoNote>
  )
}
