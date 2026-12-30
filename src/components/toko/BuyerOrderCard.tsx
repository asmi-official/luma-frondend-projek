import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { BuyerSalesOrder } from '../../api/salesOrder'
import { buyerOrderPath } from '../../lib/publicPaths'
import { formatRupiahWithPrefix } from '../../utils/currency'
import StatusPill from '../global/StatusPill'
import { formatDay, orderStatusOf } from './orderStatus'

/** One order in the buyer's lists; opens its page */
export default function BuyerOrderCard({ order }: { order: BuyerSalesOrder }) {
  const { label, tone } = orderStatusOf(order)
  return (
    <Link to={buyerOrderPath(order.id)} className="flex flex-col gap-2 rounded-[18px] bg-white p-4 shadow-[0_6px_18px_#4350c412]">
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-sm font-semibold break-all">{order.so_no}</span>
          <span className="block truncate text-xs text-[#5d6979]">{order.company?.company_name}</span>
        </span>
        <StatusPill tone={tone}>{label}</StatusPill>
      </span>
      <span className="line-clamp-1 text-[13px] text-[#4d5057]">{[...new Set(order.items.map((item) => item.product_name))].join(', ')}</span>
      <span className="flex items-center justify-between gap-3 border-t border-[#f0f1f6] pt-2 text-sm">
        <span className="text-xs text-[#5d6979]">{formatDay(order.created_at)}</span>
        <span className="flex items-center gap-1 font-semibold">
          {formatRupiahWithPrefix(Number(order.total))}
          <ChevronRight size={16} className="text-[#7d8796]" />
        </span>
      </span>
    </Link>
  )
}
