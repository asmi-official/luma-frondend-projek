import { Link } from 'react-router-dom'
import type { SalesOrder } from '../../api/salesOrder'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import { CREDIT_PARAM, CREDIT_TYPE, TAB_PARAM } from '../../lib/notificationLink'
import { formatRupiahWithPrefix } from '../../utils/currency'

/** Why the bill is what it is: credit notes for this order, and the balance it used from earlier ones */
export function OrderCredits({ order }: { order: Pick<SalesOrder, 'credit_notes' | 'balance_uses'> }) {
  const { menus } = useAccess()
  const canOpen = canOpenMenu(menus, 'Debit & Credit Note')
  const rows = [
    ...order.credit_notes.map(({ id, note_no, reason, amount, bill_amount }) => ({ id, key: id, note_no, text: bill_amount > 0 ? `${reason}, memotong tagihan` : `${reason}, jadi saldo atau transfer`, amount: bill_amount > 0 ? bill_amount : amount })),
    ...order.balance_uses.map(({ id, credit_note_id, note_no, amount }) => ({ id: credit_note_id, key: id, note_no, text: 'Saldo customer yang dipakai', amount })),
  ]
  if (rows.length === 0) return null
  return (
    <section className="flex flex-col gap-2 rounded-xl border border-[#ebedf1] px-4 py-3 text-[13px] leading-[1.5]">
      <h3 className="text-sm font-semibold text-[#20242d]">Credit note</h3>
      {rows.map((row) => (
        <div key={row.key} className="flex justify-between gap-3">
          <span className="min-w-0 break-words text-[#6a7789]">
            {canOpen ? <Link to={`${routeByLabel['Debit & Credit Note']}?${TAB_PARAM}=${CREDIT_TYPE}&${CREDIT_PARAM}=${row.id}`} className="font-semibold text-[#4e5bd6] hover:underline">{row.note_no}</Link> : <span className="font-semibold text-[#20242d]">{row.note_no}</span>}
            <span className="block">{row.text}</span>
          </span>
          <span className="shrink-0 font-semibold text-[#20242d]">-{formatRupiahWithPrefix(row.amount)}</span>
        </div>
      ))}
    </section>
  )
}
