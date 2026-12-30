import type { ReactNode } from 'react'
import type { DebitNote } from '../../api/debitNote'
import { formatShortMonthDate } from '../../utils/date'
import RecordCard from '../global/RecordCard'
import ResponsiveList from '../global/ResponsiveList'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { formatClaim, formatRemaining, notePill } from './debitNoteText'

const HEADERS = ['No. Debit Note', 'Supplier', 'Klaim', 'Jumlah', 'Sisa', 'Batas Mengganti', 'Status']

function NotePill({ note }: { note: DebitNote }) {
  const { label, tone } = notePill(note)
  return <StatusPill tone={tone}>{label}</StatusPill>
}

type DebitNoteListProps = { notes: DebitNote[]; message: ReactNode; onView: (note: DebitNote) => void }

export function DebitNoteList({ notes, message, onView }: DebitNoteListProps) {
  return (
    <ResponsiveList
      message={message}
      cards={notes.map((note) => (
        <RecordCard
          key={note.id}
          title={note.supplier_name}
          subtitle={note.note_no}
          badges={<NotePill note={note} />}
          onView={() => onView(note)}
          fields={[
            { label: 'Klaim', value: note.promo.name, isWide: true },
            { label: 'Jumlah', value: formatClaim(note) },
            note.status === 'open' ? { label: 'Sisa', value: formatRemaining(note) } : { label: 'Tanggal', value: formatDay(note.created_at) },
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
              <td className="px-4">
                {note.supplier_name}
                <span className="block text-xs text-[#6a7789]">{note.company?.company_name ?? '-'}</span>
              </td>
              <td className="px-4">{note.promo.name}</td>
              <td className="px-4 font-semibold whitespace-nowrap">{formatClaim(note)}</td>
              <td className="px-4">{note.status === 'cancelled' ? '-' : formatRemaining(note)}</td>
              <td className="px-4 whitespace-nowrap">{note.pay_by ? formatShortMonthDate(note.pay_by) : '-'}</td>
              <td className="px-4 whitespace-nowrap"><NotePill note={note} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </ResponsiveList>
  )
}
