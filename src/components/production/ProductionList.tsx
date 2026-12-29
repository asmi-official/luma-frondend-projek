import type { ReactNode } from 'react'
import type { Production } from '../../api/production'
import { formatNumber } from '../../utils/currency'
import RecordCard from '../global/RecordCard'
import ResponsiveList from '../global/ResponsiveList'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { describeResult, PRODUCTION_STATUS } from './productionStatus'

const HEADERS = ['No. Produksi', 'Produk', 'Rencana', 'Hasil Jadi', 'Dikerjakan Oleh', 'Status']

type ProductionListProps = { productions: Production[]; message: ReactNode; onView: (production: Production) => void }

function ProductionPill({ status }: Pick<Production, 'status'>) {
  const { label, tone } = PRODUCTION_STATUS[status]
  return <StatusPill tone={tone}>{label}</StatusPill>
}

export function ProductionList({ productions, message, onView }: ProductionListProps) {
  return (
    <ResponsiveList
      message={message}
      cards={productions.map((production) => (
        <RecordCard
          key={production.id}
          title={production.product_name}
          subtitle={production.production_no}
          badges={<ProductionPill status={production.status} />}
          onView={() => onView(production)}
          fields={[
            { label: 'Rencana', value: `${formatNumber(production.quantity)} ${production.unit}` },
            { label: 'Hasil Jadi', value: describeResult(production) },
            { label: 'Mulai', value: formatDay(production.created_at) },
            { label: 'Dikerjakan Oleh', value: production.worker_name },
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
          {productions.map((production) => (
            <tr key={production.id} className="h-[60px] even:bg-[#fafafb]">
              <td className="px-4 whitespace-nowrap">
                <button type="button" onClick={() => onView(production)} className="font-semibold text-[#4e5bd6] hover:underline">{production.production_no}</button>
                <span className="block text-xs text-[#6a7789]">{formatDay(production.created_at)}</span>
              </td>
              <td className="px-4 text-[#20242d]">
                {production.product_name}
                <span className="block text-xs text-[#6a7789]">{production.company?.company_name ?? '-'}</span>
              </td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">{formatNumber(production.quantity)} {production.unit}</td>
              <td className="px-4 font-semibold whitespace-nowrap text-[#20242d]">{describeResult(production)}</td>
              <td className="px-4 text-[#20242d]">{production.worker_name}</td>
              <td className="px-4"><ProductionPill status={production.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </ResponsiveList>
  )
}
