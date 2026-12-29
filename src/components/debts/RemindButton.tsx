import { Send } from 'lucide-react'
import type { Debt } from '../../api/debt'
import { resendSalesInvoice } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { toIsoDate } from '../../utils/period'
import { useDebtAction } from './useDebtAction'

/** Sends the invoice again on WhatsApp. Only once the bill has a due date, because before that nothing has to be paid */
export function RemindButton({ debt }: { debt: Debt }) {
  const remind = useDebtAction(resendSalesInvoice)
  if (!debt.due_date) return null
  const isRemindedToday = debt.last_reminded_on === toIsoDate(new Date())

  return (
    <span className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => remind.mutate(debt.id)}
        disabled={remind.isPending || isRemindedToday}
        className="flex h-9 items-center gap-1.5 rounded-lg border border-[#4e5bd6] bg-white px-3 text-[13px] font-semibold whitespace-nowrap text-[#4e5bd6] hover:bg-[#f7f8fc] disabled:border-[#d9dde2] disabled:text-[#8a929b]"
      >
        <Send size={15} />
        {remind.isPending ? 'Mengirim...' : isRemindedToday ? 'Sudah Diingatkan' : 'Ingatkan'}
      </button>
      {remind.isError && <span role="alert" className="text-xs text-[#c83e50]">{getApiErrorMessage(remind.error, 'Gagal dikirim. Coba lagi.')}</span>}
    </span>
  )
}
