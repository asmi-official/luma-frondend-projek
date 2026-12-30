import { useQuery } from '@tanstack/react-query'
import { Ban } from 'lucide-react'
import { useState } from 'react'
import { cancelDebitNote, debitNoteDetailOptions, reviseDebitNote } from '../../api/debitNote'
import { formatRupiahWithPrefix } from '../../utils/currency'
import DocumentRecord from '../global/DocumentRecord'
import DrawerPanel from '../global/DrawerPanel'
import FactList from '../global/FactList'
import InfoNote from '../global/InfoNote'
import ReasonForm from '../global/ReasonForm'
import StatusPill from '../global/StatusPill'
import WarningNote from '../global/WarningNote'
import { CheckRepayment } from './CheckRepayment'
import { ClaimForm } from './ClaimForm'
import { claimFacts, describePayBy, formatRemaining, notePill, noteSteps, waitingRepayment } from './debitNoteText'
import { NoteDocument } from './NoteDocument'
import { NoteOrders } from './NoteOrders'
import { NoteStatus } from './NoteStatus'
import { NoteSteps, type NoteStep } from './NoteSteps'
import { Repayments } from './Repayments'
import { useNoteAction } from './useNoteAction'

/** One claim to a supplier, with the step that is waiting for the business */
export function DebitNoteDrawer({ noteId, onClose }: { noteId: string; onClose: () => void }) {
  const { data: note, isError } = useQuery(debitNoteDetailOptions(noteId))
  const [step, setStep] = useState<NoteStep | null>(null)
  const cancel = useNoteAction(cancelDebitNote)
  const close = () => setStep(null)

  if (!note) {
    return (
      <DrawerPanel open onClose={onClose} title="Debit Note">
        <p className="py-14 text-center text-sm text-[#6a7789]">{isError ? 'Debit note gagal dimuat. Silakan coba lagi.' : 'Memuat debit note...'}</p>
      </DrawerPanel>
    )
  }

  const { label, tone } = notePill(note)
  const waiting = waitingRepayment(note)
  const isUnanswered = note.status === 'proposed' || note.status === 'revising'

  return (
    <>
      <DrawerPanel
        open
        onClose={onClose}
        title={note.note_no}
        description={`${note.supplier_name}, ${note.company?.company_name ?? '-'}`}
        headerExtra={<div className="pt-1"><StatusPill tone={tone}>{label}</StatusPill></div>}
        footer={<NoteSteps note={note} onStep={setStep} />}
      >
        <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
          {note.change_request && <WarningNote title={`${note.change_request.by}, ${note.supplier_name}:`}>“{note.change_request.text}”</WarningNote>}
          <NoteStatus note={note} />
          <FactList
            facts={[
              ...claimFacts(note, note.usages.length),
              ['Nilai klaim', formatRupiahWithPrefix(note.amount)],
              ...(note.status === 'open' ? [['Sisa klaim', formatRemaining(note)] as [string, string]] : []),
              ...(note.status === 'open' && note.pay_by ? [['Diganti supplier', describePayBy(note.pay_by)] as [string, string]] : []),
            ]}
          />
          {note.returned_orders.length > 0 && (
            <WarningNote title="Ada barang yang kembali sesudah diklaim">{note.returned_orders.join(', ')}. Bicarakan dengan supplier kalau nilainya perlu disesuaikan.</WarningNote>
          )}
          <Repayments note={note} />
          <NoteOrders note={note} />
          <NoteDocument note={note} />
          <DocumentRecord steps={noteSteps(note)} reason={note.cancel_reason} />
          {isUnanswered && (
            <button type="button" onClick={() => setStep('cancel')} className="flex h-9 items-center gap-1.5 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
              <Ban size={15} />
              Batalkan Klaim
            </button>
          )}
        </div>
      </DrawerPanel>
      {step === 'check' && waiting && <CheckRepayment note={note} payment={waiting} onClose={close} />}
      {step === 'revise' && (
        <ClaimForm
          title="Keluarkan SO"
          submitLabel="Kirim Lagi"
          promo={note.promo}
          unit={note.promo.products[0].unit}
          usages={note.usages}
          canClaim={() => true}
          onSend={(usage_ids) => reviseDebitNote({ id: note.id, usage_ids })}
          onClose={close}
          onSent={close}
        >
          <InfoNote title="SO yang dikeluarkan tidak hangus">Hilangkan centangnya. SO itu masih bisa diklaim menyusul, selama belum lewat batas klaim.</InfoNote>
        </ClaimForm>
      )}
      {step === 'cancel' && (
        <ReasonForm
          title="Batalkan Klaim Ini?"
          subtitle={note.note_no}
          submitLabel="Ya, Batalkan"
          placeholder="Contoh: salah pilih promo"
          hint="Supplier bisa membaca alasannya. SO-nya bisa diklaim lagi."
          onSend={(reason) => cancel.mutateAsync({ id: note.id, reason })}
          onClose={close}
        />
      )}
    </>
  )
}
