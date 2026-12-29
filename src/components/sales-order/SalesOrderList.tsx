import type { ReactNode } from 'react'
import type { SalesOrder } from '../../api/salesOrder'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import { isShortOfStock } from '../delivery-order/deliveryProgress'
import RecordCard from '../global/RecordCard'
import ResponsiveList from '../global/ResponsiveList'
import StatusPill from '../global/StatusPill'
import { formatDay, orderStatusOf, readyDate } from '../toko/orderStatus'

const HEADERS = ['No. Sales Order', 'Pembeli', 'Produk', 'Cabang', 'Dipesan', 'Harus siap', 'Total', 'Status']

const summarizeItems = (order: SalesOrder) => order.items.map(({ product_name, quantity, unit }) => `${product_name} ${formatNumber(quantity)} ${unit}`).join(', ')

const readyLabel = (order: SalesOrder) => {
  const ready = readyDate(order)
  return ready ? formatDay(ready) : '-'
}

const Status = ({ order }: { order: SalesOrder }) => {
  const { tone, label } = orderStatusOf(order)
  return (
    <span className="flex flex-wrap gap-1.5">
      <StatusPill tone={tone}>{label}</StatusPill>
      {isShortOfStock(order) && <StatusPill tone="amber">Stok Kurang</StatusPill>}
    </span>
  )
}

type SalesOrderListProps = { orders: SalesOrder[]; message: ReactNode; onView: (order: SalesOrder) => void }

export function SalesOrderList({ orders, message, onView }: SalesOrderListProps) {
  return (
    <ResponsiveList
      message={message}
      cards={orders.map((order) => (
        <RecordCard
          key={order.id}
          title={order.buyer_name}
          subtitle={order.so_no}
          badges={<Status order={order} />}
          onView={() => onView(order)}
          fields={[
            order.status === 'paid' ? { label: 'Harus siap', value: readyLabel(order) } : { label: 'Dipesan', value: formatDay(order.created_at) },
            { label: 'Total', value: formatRupiahWithPrefix(Number(order.total)) },
            { label: 'Produk', value: summarizeItems(order) },
            { label: 'Cabang', value: order.company?.company_name ?? '-' },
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
                <button type="button" onClick={() => onView(order)} className="font-semibold text-[#4e5bd6] hover:underline">{order.so_no}</button>
              </td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">
                {order.buyer_name}
                <span className="block text-xs text-[#6a7789]">{order.contact_name}</span>
              </td>
              <td className="w-full max-w-0 truncate px-4 text-[#20242d]" title={summarizeItems(order)}>{summarizeItems(order)}</td>
              <td className="px-4 whitespace-nowrap text-[#6a7789]">{order.company?.company_name ?? '-'}</td>
              <td className="px-4 whitespace-nowrap text-[#6a7789]">{formatDay(order.created_at)}</td>
              <td className="px-4 font-semibold whitespace-nowrap text-[#20242d]">{readyLabel(order)}</td>
              <td className="px-4 font-semibold whitespace-nowrap text-[#20242d]">{formatRupiahWithPrefix(Number(order.total))}</td>
              <td className="px-4 py-2"><Status order={order} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </ResponsiveList>
  )
}
