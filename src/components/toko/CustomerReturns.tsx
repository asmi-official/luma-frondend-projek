import type { CustomerReturn, SalesOrderItem } from '../../api/salesOrder'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import StatusPill, { type StatusPillTone } from '../global/StatusPill'

const STATUS: Record<CustomerReturn['status'], { label: string; tone: StatusPillTone }> = {
  proposed: { label: 'Menunggu Persetujuan', tone: 'amber' },
  revising: { label: 'Minta Diubah', tone: 'amber' },
  open: { label: 'Uang Belum Dikirim', tone: 'purple' },
  done: { label: 'Uang Sudah Dikirim', tone: 'green' },
  cancelled: { label: 'Dibatalkan', tone: 'red' },
}

type CustomerReturnsProps = { returns: CustomerReturn[]; items: Omit<SalesOrderItem, 'product_id'>[] }

/** Paid goods that will not be delivered, and the money that comes back for them. Agreeing happens through the link in WhatsApp */
export default function CustomerReturns({ returns, items }: CustomerReturnsProps) {
  const describe = (row: CustomerReturn) =>
    row.items
      .flatMap(({ sales_order_item_id, quantity }) => {
        const item = items.find(({ id }) => id === sales_order_item_id)
        return item ? [`${item.product_name} ${formatNumber(quantity)} ${item.unit}`] : []
      })
      .join(', ')

  return (
    <ul className="flex flex-col divide-y divide-[#f0f1f6]">
      {returns.map((row) => (
        <li key={row.return_no} className="flex flex-col gap-1 py-3 text-[13px] leading-[1.5] text-[#5d6979] last:pb-0">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold break-all text-[#20242d]">{row.return_no}</span>
            <StatusPill tone={STATUS[row.status].tone}>{STATUS[row.status].label}</StatusPill>
          </span>
          <span className="flex justify-between gap-3">
            <span className="min-w-0 break-words">{describe(row)}</span>
            <span className="shrink-0 font-semibold text-[#20242d]">{formatRupiahWithPrefix(Number(row.refund_amount))}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
