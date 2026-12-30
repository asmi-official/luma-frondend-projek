import { useState } from 'react'
import type { Debt } from '../../api/debt'
import { extendDueDate } from '../../api/salesOrder'
import { formatShortMonthDate } from '../../utils/date'
import { toIsoDate } from '../../utils/period'
import DateTimeInput from '../global/DateTimeInput'
import LabeledField from '../global/LabeledField'
import ReasonForm from '../global/ReasonForm'
import { useDebtAction } from './useDebtAction'

const dayAfter = (isoDate: string) => {
  const date = new Date(`${isoDate}T00:00:00`)
  date.setDate(date.getDate() + 1)
  return toIsoDate(date)
}

/** A later due date; the customer gets the invoice again with the new one */
export function ExtendDueDate({ bill, onClose }: { bill: Pick<Debt, 'id' | 'doc_no' | 'party'> & { due_date: string }; onClose: () => void }) {
  const [dueDate, setDueDate] = useState('')
  const extend = useDebtAction(extendDueDate)
  const today = toIsoDate(new Date())
  const first = dayAfter(bill.due_date)

  return (
    <ReasonForm
      title="Beri Waktu"
      subtitle={`${bill.doc_no}, ${bill.party}`}
      submitLabel="Simpan dan Kabari"
      placeholder="Contoh: sudah janji bayar setelah gajian"
      hint="Tersimpan di tagihan ini. Customer hanya dikabari tanggal barunya."
      isIncomplete={!dueDate}
      onSend={(reason) => extend.mutateAsync({ id: bill.id, due_date: dueDate, reason })}
      onClose={onClose}
      lead={
        <LabeledField label="Jatuh tempo baru" hint={`Sekarang ${formatShortMonthDate(bill.due_date)}.`}>
          <DateTimeInput type="date" value={dueDate} onChange={setDueDate} min={first > today ? first : today} placeholder="Pilih tanggal" formatValue={formatShortMonthDate} />
        </LabeledField>
      }
    />
  )
}
