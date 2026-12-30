import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Debt } from '../../api/debt'
import { writeOffBill } from '../../api/salesOrder'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import { DETAIL_PARAM } from '../../lib/notificationLink'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatShortMonthDate } from '../../utils/date'
import ReasonForm from '../global/ReasonForm'
import StatusPill from '../global/StatusPill'
import { debtStatusOf, describeDueDate } from './debtStatus'
import { ExtendDueDate } from './ExtendDueDate'
import { RemindButton } from './RemindButton'
import { useDebtAction } from './useDebtAction'

/** One open bill of a customer. More time, or giving up on it, is up to the Owner */
export function BillCard({ bill }: { bill: Debt }) {
  const { isOwner, menus } = useAccess()
  const [step, setStep] = useState<'extend' | 'writeOff' | null>(null)
  const writeOff = useDebtAction(writeOffBill)
  const status = debtStatusOf(bill)
  const close = () => setStep(null)
  const canOpen = canOpenMenu(menus, 'Sales Order')

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {canOpen ? (
          <Link to={`${routeByLabel['Sales Order']}?${DETAIL_PARAM}=${bill.id}`} className="text-sm font-semibold break-all text-[#4e5bd6] hover:underline">{bill.doc_no}</Link>
        ) : (
          <span className="text-sm font-semibold break-all text-[#20242d]">{bill.doc_no}</span>
        )}
        <StatusPill tone={status.tone}>{status.label}</StatusPill>
      </div>
      <dl className="flex flex-col gap-1.5">
        <Row label="Sisa" value={formatRupiahWithPrefix(bill.remaining)} />
        {bill.credited > 0 && <Row label={`Sudah dipotong credit note ${bill.credit_note_nos}`} value={`-${formatRupiahWithPrefix(bill.credited)}`} />}
        <Row label="Jatuh tempo" value={describeDueDate(bill)} />
        {bill.last_reminded_on && <Row label="Terakhir diingatkan lewat WA" value={formatShortMonthDate(bill.last_reminded_on)} />}
      </dl>
      {bill.has_proof && <p className="text-[#8066b5]">Customer sudah mengirim bukti transfer. Cek uangnya di Sales Order.</p>}
      {bill.due_date && (
        <div className="flex flex-wrap items-start gap-2">
          <RemindButton debt={bill} />
          {isOwner && (
            <>
              <button type="button" onClick={() => setStep('extend')} className="h-9 rounded-lg border border-[#d9dce3] bg-white px-3 font-semibold text-[#4d5057] hover:bg-[#f7f8fc]">
                Beri Waktu
              </button>
              <button type="button" onClick={() => setStep('writeOff')} className="h-9 px-2 font-semibold text-[#d1293d]">
                Tidak Bisa Ditagih
              </button>
            </>
          )}
        </div>
      )}
      {step === 'extend' && <ExtendDueDate bill={{ ...bill, due_date: bill.due_date! }} onClose={close} />}
      {step === 'writeOff' && (
        <ReasonForm
          title="Tidak Bisa Ditagih?"
          subtitle={`${bill.doc_no}, ${bill.party}, sisa ${formatRupiahWithPrefix(bill.remaining)}`}
          submitLabel="Ya, Tutup Tagihan"
          placeholder="Contoh: tokonya sudah tutup dan tidak bisa dihubungi"
          hint="Tidak jadi penjualan, dan customer tidak bisa berhutang lagi. Tidak bisa dikembalikan."
          onSend={(reason) => writeOff.mutateAsync({ id: bill.id, reason })}
          onClose={close}
        />
      )}
    </li>
  )
}

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between gap-4">
    <dt className="min-w-0 text-[#6a7789]">{label}</dt>
    <dd className="shrink-0 font-medium text-[#20242d]">{value}</dd>
  </div>
)
