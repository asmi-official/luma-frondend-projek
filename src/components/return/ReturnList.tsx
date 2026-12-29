import type { ReactNode } from 'react'
import RecordCard from '../global/RecordCard'
import ResponsiveList from '../global/ResponsiveList'
import StatusPill, { type StatusPillTone } from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'

/** One return in the list, of a customer or to a supplier */
export type ReturnRow = {
  id: string
  return_no: string
  party: string
  /** The document the goods came with */
  source_no: string
  goods: string
  resolution: string
  created_at: string
  branch: string
  status: { label: string; tone: StatusPillTone }
}

const Status = ({ status }: Pick<ReturnRow, 'status'>) => <StatusPill tone={status.tone}>{status.label}</StatusPill>

type ReturnListProps = {
  rows: ReturnRow[]
  /** What the other side is called: Customer or Supplier */
  partyLabel: string
  message: ReactNode
  onView: (id: string) => void
}

export function ReturnList({ rows, partyLabel, message, onView }: ReturnListProps) {
  const headers = ['No. Return', partyLabel, 'Barang rusak', 'Penyelesaian', 'Tanggal', 'Status']
  return (
    <ResponsiveList
      message={message}
      cards={rows.map((row) => (
        <RecordCard
          key={row.id}
          title={row.return_no}
          subtitle={row.party}
          badges={<Status status={row.status} />}
          onView={() => onView(row.id)}
          fields={[
            { label: 'Barang rusak', value: row.goods, isWide: true },
            { label: 'Penyelesaian', value: row.resolution },
            { label: 'Tanggal', value: formatDay(row.created_at) },
          ]}
        />
      ))}
    >
      <table className="w-full text-left text-[13px] leading-[1.4]">
        <thead className="border-b border-[#ebedf1] bg-[#fafafb] text-xs text-[#797c81]">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-4 py-3 font-medium whitespace-nowrap">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="h-[60px] even:bg-[#fafafb]">
              <td className="px-4 whitespace-nowrap">
                <button type="button" onClick={() => onView(row.id)} className="font-semibold text-[#4e5bd6] hover:underline">{row.return_no}</button>
              </td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">
                {row.party}
                <span className="block text-xs text-[#6a7789]">{row.source_no}</span>
              </td>
              <td className="w-full max-w-0 truncate px-4 text-[#20242d]" title={row.goods}>{row.goods}</td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">{row.resolution}</td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">
                {formatDay(row.created_at)}
                <span className="block text-xs text-[#6a7789]">{row.branch}</span>
              </td>
              <td className="px-4"><Status status={row.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </ResponsiveList>
  )
}
