import type { DebitNoteDetail, Repayment } from '../../api/debitNote'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatShortMonthDate } from '../../utils/date'
import EvidencePhoto from '../global/EvidencePhoto'
import { describeRepayment, formatRemaining, METHOD_LABEL } from './debitNoteText'

/** What the supplier paid and for which claim, and what was refused */
export function Repayments({ note }: { note: DebitNoteDetail }) {
  const answered = note.payments.filter(({ status }) => status !== 'waiting')
  if (answered.length === 0) return null
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      <h3 className="text-sm font-semibold text-[#20242d]">Penggantian dari supplier</h3>
      {answered.map((payment) => (
        <RepaymentRow key={payment.id} payment={payment} unit={note.promo?.free_product?.unit ?? ''} />
      ))}
      <p className="flex justify-between gap-4 border-t border-[#ebedf1] pt-3 text-sm font-semibold text-[#20242d]">
        Sisa klaim
        <span className="text-right">{note.remaining > 0 ? formatRemaining(note) : formatRupiahWithPrefix(0)}</span>
      </p>
    </section>
  )
}

function RepaymentRow({ payment, unit }: { payment: Repayment; unit: string }) {
  const { status, method, sent_on, sent_by, proof_url, photo_url, reject_reason } = payment
  const isRejected = status === 'rejected'
  return (
    <div className="flex flex-col gap-2">
      <p className="break-words text-[#20242d]">
        <span className="font-semibold">{isRejected ? `${METHOD_LABEL[method]}, tidak sesuai` : describeRepayment(payment, unit)}</span>
        <span className="block text-[#6a7789]">{sent_by}, {formatShortMonthDate(sent_on)}</span>
        {reject_reason && <span className="block text-[#d1293d]">Alasan: {reject_reason}</span>}
      </p>
      {proof_url && <EvidencePhoto url={proof_url} title="Bukti dari supplier" />}
      {photo_url && <EvidencePhoto url={photo_url} title="Foto barang datang" />}
    </div>
  )
}
