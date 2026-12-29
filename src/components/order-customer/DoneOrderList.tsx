import { Undo2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { summarizeLines, type Transaction } from '../../pages/riwayat-transaksi/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import RecordCard from '../global/RecordCard'
import ResponsiveList from '../global/ResponsiveList'
import StatusPill from '../global/StatusPill'
import { customerOrderNumber, OrderLabel } from './OrderLabel'

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })

const DoneBadge = ({ order }: { order: Transaction }) =>
  order.status === 'refunded' ? <StatusPill tone="amber">Refund</StatusPill> : <StatusPill tone="green">Sudah Dikirim</StatusPill>

function UndoButton({ order, onUndo }: { order: Transaction; onUndo: () => void }) {
  if (order.status === 'refunded') return null
  return (
    <button
      type="button"
      onClick={onUndo}
      aria-label={`Kembalikan pesanan ${customerOrderNumber(order)} ke Belum Dikirim`}
      title="Kembalikan ke Belum Dikirim"
      className="flex size-8 items-center justify-center rounded-lg border border-[#ebedf1] bg-white text-[#6a7789] hover:bg-[#f7f8fc]"
    >
      <Undo2 size={16} />
    </button>
  )
}

const HEADERS = ['No. Pesanan', 'Pelanggan', 'Item', 'Dipesan', 'Dikirim', 'Total', 'Status', 'Aksi']

type DoneOrderListProps = { orders: Transaction[]; message: ReactNode; onView: (order: Transaction) => void; onUndo: (order: Transaction) => void }

/** Orders that were brought to the customer, or refunded */
export function DoneOrderList({ orders, message, onView, onUndo }: DoneOrderListProps) {
  return (
    <ResponsiveList
      message={message}
      cards={orders.map((order) => (
        <RecordCard
          key={order.id}
          title={`${customerOrderNumber(order)} · ${order.customer?.name ?? '-'}`}
          subtitle={summarizeLines(order.lines)}
          badges={
            <>
              <OrderLabel order={order} />
              <DoneBadge order={order} />
            </>
          }
          menu={<UndoButton order={order} onUndo={() => onUndo(order)} />}
          onView={() => onView(order)}
          fields={[
            { label: 'Dipesan', value: formatDateTime(order.date) },
            { label: 'Dikirim', value: order.deliveredAt ? formatDateTime(order.deliveredAt) : '-' },
            { label: 'Total', value: formatRupiahWithPrefix(order.total) },
            { label: 'Cabang', value: order.branch },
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
                <span className="flex items-center gap-2">
                  <OrderLabel order={order} />
                  <button type="button" onClick={() => onView(order)} className="font-semibold text-[#4e5bd6] hover:underline">
                    {customerOrderNumber(order)}
                  </button>
                </span>
              </td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">
                {order.customer?.name}
                <span className="block text-xs text-[#8f99a7]">{order.customer?.phone}</span>
              </td>
              <td className="w-full max-w-0 truncate px-4 text-[#20242d]" title={summarizeLines(order.lines)}>{summarizeLines(order.lines)}</td>
              <td className="px-4 whitespace-nowrap text-[#6a7789]">{formatDateTime(order.date)}</td>
              <td className="px-4 whitespace-nowrap text-[#6a7789]">{order.deliveredAt ? formatDateTime(order.deliveredAt) : '-'}</td>
              <td className="px-4 font-semibold whitespace-nowrap text-[#20242d]">{formatRupiahWithPrefix(order.total)}</td>
              <td className="px-4"><DoneBadge order={order} /></td>
              <td className="px-4"><UndoButton order={order} onUndo={() => onUndo(order)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </ResponsiveList>
  )
}
