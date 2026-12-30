import { Check } from 'lucide-react'
import { useState } from 'react'
import { acceptRepayment, rejectRepayment, type DebitNoteDetail } from '../../api/debitNote'
import type { OpenNote } from '../../api/debt'
import { getApiErrorMessage } from '../../lib/apiError'
import { attachmentFromUrl } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { useNoteAction } from '../debit-note/useNoteAction'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'
import ReasonForm from '../global/ReasonForm'
import StatusPill from '../global/StatusPill'
import { noteTitle } from './payable'

type CheckDeductionProps = { note: OpenNote; /** Only with the menu of the debit notes */ canDecide: boolean; onSettled: (note: DebitNoteDetail) => void }

/** The supplier wants its debit note taken off this bill. Nothing changes before it is approved */
export function CheckDeduction({ note, canDecide, onSettled }: CheckDeductionProps) {
  const [isRejecting, setIsRejecting] = useState(false)
  const [isPreviewing, setIsPreviewing] = useState(false)
  const accept = useNoteAction(acceptRepayment, onSettled)
  const reject = useNoteAction(rejectRepayment)
  const ref = { id: note.id, paymentId: note.payment_id! }

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#cfc9f5] bg-[#fbfaff] p-4 text-[13px] leading-[1.5]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 break-words">
          <h3 className="text-sm font-semibold text-[#20242d]">{noteTitle(note)}</h3>
          <p className="text-[#6a7789]">{note.note_no}</p>
        </div>
        <StatusPill tone="purple">Perlu dicek</StatusPill>
      </div>
      <p className="flex justify-between gap-4 text-[#6a7789]">
        Potongan
        <span className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(note.amount)}</span>
      </p>
      {note.proof_url && (
        <p className="flex justify-between gap-4 text-[#6a7789]">
          Surat dari supplier
          <button type="button" onClick={() => setIsPreviewing(true)} className="font-semibold text-[#4e5bd6] hover:underline">Lihat</button>
        </p>
      )}
      <FormErrorMessage message={accept.isError ? getApiErrorMessage(accept.error, 'Gagal disimpan. Silakan coba lagi.') : null} />
      {canDecide ? (
        <div className="flex flex-col gap-2.5 [&>*]:flex-none">
          <PanelButton icon={<Check size={18} />} disabled={accept.isPending} onClick={() => accept.mutate(ref)}>{accept.isPending ? 'Menyimpan...' : 'Setujui Potongan'}</PanelButton>
          <PanelButton isOutlined disabled={accept.isPending} onClick={() => setIsRejecting(true)}>Tidak Sesuai</PanelButton>
        </div>
      ) : (
        <p className="text-[#6a7789]">Disetujui oleh yang punya akses menu Debit & Credit Note.</p>
      )}
      <AttachmentPreviewModal attachment={isPreviewing ? attachmentFromUrl(note.proof_url) : null} title="Surat dari supplier" onClose={() => setIsPreviewing(false)} />
      {isRejecting && (
        <ReasonForm
          title="Potongannya Tidak Sesuai?"
          subtitle={note.note_no}
          submitLabel="Kirim ke Supplier"
          placeholder="Contoh: jumlahnya tidak sama dengan suratnya"
          hint="Supplier dikabari lewat WhatsApp dan mengirim lagi. Hutang ini tidak berkurang."
          onSend={(reason) => reject.mutateAsync({ ...ref, reason })}
          onClose={() => setIsRejecting(false)}
        />
      )}
    </section>
  )
}
