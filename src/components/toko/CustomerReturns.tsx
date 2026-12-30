import type { CustomerReturn, SalesOrderItem } from '../../api/salesOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatPacked } from '../../utils/pack'
import { cashOf } from '../return/returnStatus'
import StatusPill, { type StatusPillTone } from '../global/StatusPill'

const STATUS: Record<CustomerReturn['status'], { label: string; tone: StatusPillTone }> = {
  proposed: { label: 'Menunggu Persetujuan', tone: 'amber' },
  revising: { label: 'Minta Diubah', tone: 'amber' },
  open: { label: 'Uang Belum Dikirim', tone: 'purple' },
  done: { label: 'Uang Sudah Dikirim', tone: 'green' },
  cancelled: { label: 'Dibatalkan', tone: 'red' },
}

/** Not paid yet, so the bill was lowered and no money moves */
function statusOf({ status, refund_amount, offset_amount }: CustomerReturn) {
  const isOffset = Number(offset_amount) > 0 && cashOf({ refund_amount, offset_amount }) === 0
  return isOffset && (status === 'open' || status === 'done') ? { label: 'Dipotong dari Tagihan', tone: 'green' as const } : STATUS[status]
}

type CustomerReturnsProps = { returns: CustomerReturn[]; items: Omit<SalesOrderItem, 'product_id'>[] }

/** Goods that will not be delivered, and what they were worth: money that comes back, or a lower bill. Agreeing happens through the link in WhatsApp */
export default function CustomerReturns({ returns, items }: CustomerReturnsProps) {
  const describe = (row: CustomerReturn) =>
    row.items
      .flatMap(({ sales_order_item_id, quantity }) => {
        const item = items.find(({ id }) => id === sales_order_item_id)
        return item ? [`${item.product_name} ${formatPacked({ ...item, quantity })}`] : []
      })
      .join(', ')

  return (
    <ul className="flex flex-col divide-y divide-[#f0f1f6]">
      {returns.map((row) => (
        <li key={row.return_no} className="flex flex-col gap-1 py-3 text-[13px] leading-[1.5] text-[#5d6979] last:pb-0">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold break-all text-[#20242d]">{row.return_no}</span>
            <StatusPill tone={statusOf(row).tone}>{statusOf(row).label}</StatusPill>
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
