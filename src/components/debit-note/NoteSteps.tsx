import { PackageCheck, Pencil, Send } from 'lucide-react'
import { saveDebitNote, type DebitNoteDetail } from '../../api/debitNote'
import { getApiErrorMessage } from '../../lib/apiError'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'
import { waitingRepayment } from './debitNoteText'
import { useNoteAction } from './useNoteAction'

export type NoteStep = 'check' | 'revise' | 'cancel'

/** The buttons for what the business has to do next. Nothing while the supplier is the one to act */
export function NoteSteps({ note, onStep }: { note: DebitNoteDetail; onStep: (step: NoteStep) => void }) {
  const propose = useNoteAction(saveDebitNote)
  const waiting = waitingRepayment(note)

  // What a price or cost claim asks is all in its form
  if (note.status === 'revising' && !note.promo) return <PanelButton icon={<Pencil size={18} />} onClick={() => onStep('revise')}>Ubah dan Kirim Lagi</PanelButton>
  if (note.status === 'revising') {
    return (
      <div className="flex flex-col gap-3">
        <FormErrorMessage message={propose.isError ? getApiErrorMessage(propose.error, 'Klaim gagal dikirim. Silakan coba lagi.') : null} />
        <div className="flex gap-3">
          {note.usages.length > 1 && <PanelButton isOutlined onClick={() => onStep('revise')}>Keluarkan SO</PanelButton>}
          <PanelButton icon={<Send size={18} />} disabled={propose.isPending} onClick={() => propose.mutate({ id: note.id, claim: { usage_ids: note.usages.map(({ id }) => id) } })}>
            {propose.isPending ? 'Mengirim...' : 'Kirim Lagi'}
          </PanelButton>
        </div>
      </div>
    )
  }
  if (!waiting) return null
  return (
    <PanelButton icon={<PackageCheck size={18} />} onClick={() => onStep('check')}>
      {waiting.method === 'goods' ? 'Cek Barang Pengganti' : 'Cek Bukti Klaim'}
    </PanelButton>
  )
}
