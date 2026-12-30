import type { ReactNode } from 'react'
import type { PurchaseOrder } from '../../api/purchaseOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import RecordCard from '../global/RecordCard'
import ResponsiveList from '../global/ResponsiveList'
import { formatDay } from '../toko/orderStatus'
import { GoodsPill, PaymentPill } from './OrderPills'
import { describeGoods } from './purchaseOrderStatus'

const HEADERS = ['No. PO', 'Supplier', 'Barang', 'Total', 'Dibutuhkan', 'Status Barang', 'Pembayaran']

type PurchaseOrderListProps = { orders: PurchaseOrder[]; message: ReactNode; onView: (order: PurchaseOrder) => void }

export function PurchaseOrderList({ orders, message, onView }: PurchaseOrderListProps) {
  return (
    <ResponsiveList
      message={message}
      cards={orders.map((order) => (
        <RecordCard
          key={order.id}
          title={order.supplier_name}
          subtitle={order.po_no}
          badges={
            <>
              <GoodsPill order={order} />
              <PaymentPill order={order} />
            </>
          }
          onView={() => onView(order)}
          fields={[
            { label: 'Barang', value: describeGoods(order.items), isWide: true },
            { label: 'Total', value: formatRupiahWithPrefix(order.payable) },
            { label: 'Dibutuhkan', value: formatDay(order.needed_date) },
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
                <button type="button" onClick={() => onView(order)} className="font-semibold text-[#4e5bd6] hover:underline">{order.po_no}</button>
                <span className="block text-xs text-[#6a7789]">{formatDay(order.created_at)}</span>
              </td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">
                {order.supplier_name}
                <span className="block text-xs text-[#6a7789]">{order.company?.company_name ?? '-'}</span>
              </td>
              <td className="w-full max-w-0 px-4 text-[#20242d]" title={describeGoods(order.items)}>
                <span className="line-clamp-2">{describeGoods(order.items)}</span>
              </td>
              <td className="px-4 font-semibold whitespace-nowrap text-[#20242d]">{formatRupiahWithPrefix(order.payable)}</td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">{formatDay(order.needed_date)}</td>
              <td className="px-4"><GoodsPill order={order} /></td>
              <td className="px-4"><PaymentPill order={order} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </ResponsiveList>
  )
}
