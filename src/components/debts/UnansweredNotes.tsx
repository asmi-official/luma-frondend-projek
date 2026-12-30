import { MessageCircle } from 'lucide-react'
import { resendDebitNote } from '../../api/debitNote'
import type { OpenNote } from '../../api/debt'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { useNoteAction } from '../debit-note/useNoteAction'
import { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import PanelButton from '../global/PanelButton'
import WarningNote from '../global/WarningNote'

/** Debit notes the supplier can still take off this bill, as long as it is not paid in full */
export function UnansweredNotes({ notes, canRemind }: { notes: OpenNote[]; canRemind: boolean }) {
  const remind = useNoteAction((all: OpenNote[]) => Promise.all(all.map(({ id }) => resendDebitNote(id))))
  const total = notes.reduce((sum, { amount }) => sum + amount, 0)
  return (
    <>
      <WarningNote title={`Ada debit note ${formatRupiahWithPrefix(total)} yang belum dijawab.`}>
        {notes.map(({ name, note_no }) => `${name}, ${note_no}`).join('. ')}. Tunggu jawaban supplier supaya bisa dipotong dari hutang ini.
      </WarningNote>
      {canRemind && (
        <div className="flex">
          <PanelButton isOutlined icon={<MessageCircle size={18} />} disabled={remind.isPending || remind.isSuccess} onClick={() => remind.mutate(notes)}>
            {remind.isPending ? 'Mengirim...' : remind.isSuccess ? 'Sudah Diingatkan' : 'Ingatkan Supplier'}
          </PanelButton>
        </div>
      )}
      <FormErrorMessage message={remind.isError ? getApiErrorMessage(remind.error, 'Pengingat gagal dikirim. Silakan coba lagi.') : null} />
      <InfoNote title="Kalau tetap dibayar penuh">Debit note tetap terbuka. Supplier menggantinya lewat transfer, atau potongan di PO lain.</InfoNote>
    </>
  )
}
