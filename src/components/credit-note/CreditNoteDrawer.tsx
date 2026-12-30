import { useQuery } from '@tanstack/react-query'
import { Ban, Check, Pencil, Wallet } from 'lucide-react'
import { useState } from 'react'
import { creditNoteDetailOptions, useAllowCreditNote, useCancelCreditNote, type CreditNote } from '../../api/creditNote'
import { useAccess } from '../../hooks/useAccess'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatRupiahWithPrefix } from '../../utils/currency'
import DocumentRecord from '../global/DocumentRecord'
import DrawerPanel from '../global/DrawerPanel'
import EvidencePhoto from '../global/EvidencePhoto'
import FactList from '../global/FactList'
import { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import PanelButton from '../global/PanelButton'
import ReasonForm from '../global/ReasonForm'
import StatusPill from '../global/StatusPill'
import WarningNote from '../global/WarningNote'
import { CreditDocument } from './CreditDocument'
import { ReviseCredit } from './CreditFlow'
import { CREDIT_REASONS, creditPill, creditSteps, describeUse, shortNo } from './creditNoteText'
import { CreditTypePill } from './CreditTypePill'
import { CreditUses } from './CreditUses'
import { RecordTransfer } from './RecordTransfer'

type Step = 'revise' | 'transfer' | 'cancel'

/** One credit note, with the step that waits for the business */
export function CreditNoteDrawer({ noteId, onClose }: { noteId: string; onClose: () => void }) {
  const { data: note, isError } = useQuery(creditNoteDetailOptions(noteId))
  const [step, setStep] = useState<Step | null>(null)
  const cancel = useCancelCreditNote()
  const close = () => setStep(null)

  if (!note) {
    return (
      <DrawerPanel open onClose={onClose} title="Credit Note">
        <p className="py-14 text-center text-sm text-[#6a7789]">{isError ? 'Credit note gagal dimuat. Silakan coba lagi.' : 'Memuat credit note...'}</p>
      </DrawerPanel>
    )
  }

  const { label, tone } = creditPill(note)
  const isOpen = note.status === 'review' || note.status === 'proposed' || note.status === 'revising'
  return (
    <>
      <DrawerPanel
        open
        onClose={onClose}
        title={note.note_no}
        description={`${note.customer_name}, ${note.company?.company_name ?? '-'}`}
        headerExtra={<div className="flex flex-wrap gap-1.5 pt-1"><CreditTypePill type={note.type} /><StatusPill tone={tone}>{label}</StatusPill></div>}
        footer={<CreditActions note={note} onStep={setStep} />}
      >
        <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
          {note.change_request && <WarningNote title={`${note.change_request.by}, ${note.customer_name}:`}>“{note.change_request.text}”</WarningNote>}
          <FactList
            facts={[
              ['Pesanan', shortNo(note.sales_order.so_no)],
              ['Alasan', CREDIT_REASONS[note.type].title],
              ['Penjelasan', note.description],
              ['Potongan', formatRupiahWithPrefix(note.amount)],
              ['Uangnya', describeUse(note)],
              ...(note.refund_account ? [['Rekening customer', note.refund_account] as [string, string]] : []),
            ]}
          />
          {note.items.length > 0 && (
            <FactList facts={note.items.map((item) => [`${item.name}, ${item.quantity} ${item.unit}`, `${formatRupiahWithPrefix(item.billed_price)} jadi ${formatRupiahWithPrefix(item.correct_price)}`] as [string, string])} />
          )}
          <CreditUses note={note} />
          {note.status === 'proposed' && <InfoNote title="Belum memotong apa pun">Tagihan baru berkurang setelah customer menekan Saya Setuju.</InfoNote>}
          {note.transfer_proof_url && <EvidencePhoto url={note.transfer_proof_url} title="Bukti transfer" />}
          <CreditDocument note={note} />
          <DocumentRecord steps={creditSteps(note)} reason={note.cancel_reason} />
          {isOpen && (
            <button type="button" onClick={() => setStep('cancel')} className="flex h-9 items-center gap-1.5 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
              <Ban size={15} />
              Batalkan Credit Note
            </button>
          )}
        </div>
      </DrawerPanel>
      {step === 'revise' && <ReviseCredit note={note} onClose={close} />}
      {step === 'transfer' && <RecordTransfer note={note} onClose={close} />}
      {step === 'cancel' && (
        <ReasonForm
          title="Batalkan Credit Note Ini?"
          subtitle={note.note_no}
          submitLabel="Ya, Batalkan"
          placeholder="Contoh: salah pilih SO"
          hint={note.status === 'review' ? 'Belum pernah terkirim ke customer.' : 'Customer bisa membaca alasannya. Tagihannya tidak berubah.'}
          onSend={(reason) => cancel.mutateAsync({ id: note.id, reason })}
          onClose={close}
        />
      )}
    </>
  )
}

/** The main step for the business, if there is one */
function CreditActions({ note, onStep }: { note: CreditNote; onStep: (step: Step) => void }) {
  const { isOwner } = useAccess()
  const allow = useAllowCreditNote()
  if (note.status === 'transfer') return <PanelButton icon={<Wallet size={18} />} onClick={() => onStep('transfer')}>Catat Transfer</PanelButton>
  if (note.status === 'revising') return <PanelButton icon={<Pencil size={18} />} onClick={() => onStep('revise')}>Ubah dan Kirim Lagi</PanelButton>
  if (note.status === 'proposed') return <PanelButton isOutlined icon={<Pencil size={18} />} onClick={() => onStep('revise')}>Ubah</PanelButton>
  if (note.status !== 'review') return null
  return (
    <div className="flex flex-col gap-3">
      <FormErrorMessage message={allow.isError ? getApiErrorMessage(allow.error, 'Credit note gagal diizinkan. Silakan coba lagi.') : null} />
      <div className="flex gap-3">
        <PanelButton isOutlined={isOwner} icon={<Pencil size={18} />} onClick={() => onStep('revise')}>Ubah</PanelButton>
        {isOwner && (
          <PanelButton icon={<Check size={18} />} disabled={allow.isPending} onClick={() => allow.mutate(note.id)}>
            {allow.isPending ? 'Mengirim...' : 'Izinkan & Kirim'}
          </PanelButton>
        )}
      </div>
    </div>
  )
}
