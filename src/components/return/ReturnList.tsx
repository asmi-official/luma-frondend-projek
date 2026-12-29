import type { ReactNode } from 'react'
import type { ReturnOrder } from '../../api/returnOrder'
import RecordCard from '../global/RecordCard'
import ResponsiveList from '../global/ResponsiveList'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { describeResolution, describeReturnItems, returnStatusOf } from './returnStatus'

const HEADERS = ['No. Return', 'Customer', 'Barang rusak', 'Penyelesaian', 'Tanggal', 'Status']

const Status = ({ order }: { order: ReturnOrder }) => {
  const { tone, label } = returnStatusOf(order)
  return <StatusPill tone={tone}>{label}</StatusPill>
}

type ReturnListProps = { orders: ReturnOrder[]; message: ReactNode; onView: (order: ReturnOrder) => void }

export function ReturnList({ orders, message, onView }: ReturnListProps) {
  return (
    <ResponsiveList
      message={message}
      cards={orders.map((order) => (
        <RecordCard
          key={order.id}
          title={order.return_no}
          subtitle={order.sales_order.buyer_name}
          badges={<Status order={order} />}
          onView={() => onView(order)}
          fields={[
            { label: 'Barang rusak', value: describeReturnItems(order), isWide: true },
            { label: 'Penyelesaian', value: describeResolution(order) },
            { label: 'Tanggal', value: formatDay(order.created_at) },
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
          {orders.map((order) => (
            <tr key={order.id} className="h-[60px] even:bg-[#fafafb]">
              <td className="px-4 whitespace-nowrap">
                <button type="button" onClick={() => onView(order)} className="font-semibold text-[#4e5bd6] hover:underline">{order.return_no}</button>
              </td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">
                {order.sales_order.buyer_name}
                <span className="block text-xs text-[#6a7789]">{order.delivery_order.do_no}</span>
              </td>
              <td className="w-full max-w-0 truncate px-4 text-[#20242d]" title={describeReturnItems(order)}>{describeReturnItems(order)}</td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">{describeResolution(order)}</td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">
                {formatDay(order.created_at)}
                <span className="block text-xs text-[#6a7789]">{order.company?.company_name ?? '-'}</span>
              </td>
              <td className="px-4"><Status order={order} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </ResponsiveList>
  )
}
