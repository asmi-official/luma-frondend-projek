import type { CreditNote } from '../../api/creditNote'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatDay } from '../toko/orderStatus'
import { shortNo } from './creditNoteText'

/** Where the balance went. An order that was cancelled gave its part back */
export function CreditUses({ note }: { note: CreditNote }) {
  if (note.balance_amount === 0) return null
  return (
    <section className="flex flex-col gap-2 rounded-xl border border-[#ebedf1] px-4 py-3 text-[13px] leading-[1.5]">
      <h3 className="text-sm font-semibold text-[#20242d]">Saldo customer</h3>
      {note.uses.map((use) => {
        const isBack = use.sales_order?.status === 'cancelled' || use.sales_order?.status === 'rejected'
        return (
          <p key={use.id} className="flex justify-between gap-3">
            <span className="text-[#6a7789]">{use.sales_order ? shortNo(use.sales_order.so_no) : '-'}, {formatDay(use.created_at)}{isBack && ', batal dan kembali'}</span>
            <span className={`shrink-0 font-semibold ${isBack ? 'text-[#8a929b] line-through' : 'text-[#20242d]'}`}>-{formatRupiahWithPrefix(use.amount)}</span>
          </p>
        )
      })}
      <p className="flex justify-between gap-3 border-t border-[#ebedf1] pt-2 text-sm font-semibold text-[#20242d]">
        <span>Sisa saldo</span>
        <span>{formatRupiahWithPrefix(note.rest_balance)}</span>
      </p>
    </section>
  )
}
