import { CircleCheck } from 'lucide-react'
import type { DebitNoteDetail } from '../../api/debitNote'
import { formatRupiahWithPrefix } from '../../utils/currency'

/** What approving a deduction did to its debit note */
export const SettledNotes = ({ notes }: { notes: DebitNoteDetail[] }) =>
  notes.map(({ id, note_no, status, remaining }) => (
    <p key={id} className="flex w-full items-start gap-2 text-[13px] leading-[1.5] font-medium break-words text-[#149042]">
      <CircleCheck size={18} className="shrink-0" />
      {status === 'paid' ? `Debit note ${note_no} sudah Lunas` : `Potongan ${note_no} disetujui. Sisanya ${formatRupiahWithPrefix(remaining)} masih ditagih ke supplier.`}
    </p>
  ))
