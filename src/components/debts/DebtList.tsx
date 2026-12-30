import type { ReactNode } from 'react'
import type { Debt, DebtSide } from '../../api/debt'
import { formatRupiahWithPrefix } from '../../utils/currency'
import RecordCard from '../global/RecordCard'
import ResponsiveList from '../global/ResponsiveList'
import StatusPill from '../global/StatusPill'
import { debtStatusOf, describeDueDate } from './debtStatus'
import { RemindButton } from './RemindButton'

const PARTY: Record<DebtSide, { name: string; doc: string }> = {
  receivables: { name: 'Customer', doc: 'No. Sales Order' },
  payables: { name: 'Supplier', doc: 'No. Purchase Order' },
}

function Status({ debt }: { debt: Debt }) {
  const { label, tone } = debtStatusOf(debt)
  const note = debt.debit_note
  return (
    <span className="flex flex-wrap gap-1.5">
      <StatusPill tone={tone}>{label}</StatusPill>
      {note && <StatusPill tone={note.state === 'checking' ? 'purple' : 'amber'}>{note.state === 'checking' ? `Potongan ${formatRupiahWithPrefix(note.amount)}, perlu kamu cek` : `Debit note ${formatRupiahWithPrefix(note.amount)}, belum dijawab`}</StatusPill>}
    </span>
  )
}

type DebtListProps = {
  side: DebtSide
  debts: Debt[]
  message: ReactNode
  onView: (debt: Debt) => void
}

/** Bills that are still open, the most overdue on top */
export function DebtList({ side, debts, message, onView }: DebtListProps) {
  const { name, doc } = PARTY[side]
  const canRemind = side === 'receivables'
  return (
    <ResponsiveList
      message={message}
      cards={debts.map((debt) => (
        <RecordCard
          key={debt.id}
          title={debt.party}
          subtitle={debt.doc_no}
          badges={<Status debt={debt} />}
          onView={() => onView(debt)}
          fields={[
            { label: 'Sisa', value: formatRupiahWithPrefix(debt.remaining) },
            { label: 'Jatuh tempo', value: describeDueDate(debt) },
          ]}
        />
      ))}
    >
      <table className="w-full text-left text-[13px] leading-[1.4]">
        <thead className="border-b border-[#ebedf1] bg-[#fafafb] text-xs text-[#797c81]">
          <tr>
            {[name, doc, 'Cabang', 'Sisa', 'Jatuh Tempo', 'Status', ...(canRemind ? ['Aksi'] : [])].map((header) => (
              <th key={header} className="px-4 py-3 font-medium whitespace-nowrap">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {debts.map((debt) => (
            <tr key={debt.id} className="h-[60px] even:bg-[#fafafb]">
              <td className="px-4 text-[#20242d]">
                <button type="button" onClick={() => onView(debt)} className="text-left font-semibold text-[#4e5bd6] hover:underline">{debt.party}</button>
                <span className="block text-xs text-[#6a7789]">{debt.phone}</span>
              </td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">{debt.doc_no}</td>
              <td className="px-4 text-[#6a7789]">{debt.company_name}</td>
              <td className="px-4 font-semibold whitespace-nowrap text-[#20242d]">{formatRupiahWithPrefix(debt.remaining)}</td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">{describeDueDate(debt)}</td>
              <td className="px-4 py-2"><Status debt={debt} /></td>
              {canRemind && <td className="px-4 py-2"><RemindButton debt={debt} /></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </ResponsiveList>
  )
}
