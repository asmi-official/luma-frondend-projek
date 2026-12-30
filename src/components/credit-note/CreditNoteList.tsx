import type { ReactNode } from 'react'
import type { CreditNote } from '../../api/creditNote'
import { formatRupiahWithPrefix } from '../../utils/currency'
import RecordCard from '../global/RecordCard'
import ResponsiveList from '../global/ResponsiveList'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { creditPill, describeUse, shortNo } from './creditNoteText'
import { CreditTypePill } from './CreditTypePill'

const HEADERS = ['No. Credit Note', 'Tipe', 'Pesanan', 'Customer', 'Potongan', 'Status']

function CreditPill({ note }: { note: CreditNote }) {
  const { label, tone } = creditPill(note)
  return <StatusPill tone={tone}>{label}</StatusPill>
}

type CreditNoteListProps = { notes: CreditNote[]; message: ReactNode; onView: (note: CreditNote) => void }

export function CreditNoteList({ notes, message, onView }: CreditNoteListProps) {
  return (
    <ResponsiveList
      message={message}
      cards={notes.map((note) => (
        <RecordCard
          key={note.id}
          title={note.description}
          subtitle={`${shortNo(note.note_no)}, ${note.customer_name}`}
          badges={<><CreditTypePill type={note.type} /><CreditPill note={note} /></>}
          onView={() => onView(note)}
          fields={[
            { label: 'Potongan', value: formatRupiahWithPrefix(note.amount) },
            { label: 'Pesanan', value: shortNo(note.sales_order.so_no) },
          ]}
        />
      ))}
    >
      <table className="w-full text-left text-[13px] leading-[1.4]">
        <thead className="border-b border-[#ebedf1] bg-[#fafafb] text-xs text-[#797c81]">
          <tr>
            {HEADERS.map((header) => (
              <th key={header} className="px-4 py-3 font-medium whitespace-nowrap">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {notes.map((note) => (
            <tr key={note.id} className="h-[60px] text-[#20242d] even:bg-[#fafafb]">
              <td className="px-4 whitespace-nowrap">
                <button type="button" onClick={() => onView(note)} className="font-semibold text-[#4e5bd6] hover:underline">{note.note_no}</button>
                <span className="block text-xs text-[#6a7789]">{formatDay(note.created_at)}</span>
              </td>
              <td className="px-4"><CreditTypePill type={note.type} /></td>
              <td className="px-4 whitespace-nowrap">{shortNo(note.sales_order.so_no)}</td>
              <td className="px-4">
                {note.customer_name}
                <span className="block text-xs text-[#6a7789]">{note.company?.company_name ?? '-'}</span>
              </td>
              <td className="px-4 whitespace-nowrap">
                <span className="font-semibold">{formatRupiahWithPrefix(note.amount)}</span>
                <span className="block text-xs text-[#6a7789]">{describeUse(note)}</span>
              </td>
              <td className="px-4 whitespace-nowrap"><CreditPill note={note} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </ResponsiveList>
  )
}
