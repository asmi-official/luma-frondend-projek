import type { SalesOrderItem } from '../../api/salesOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { describePriced, pricedTotal } from '../../utils/pack'

/** The products of a Sales Order with their amounts and the total; for the buyer and the supplier */
export default function OrderItems({ items, total }: { items: Omit<SalesOrderItem, 'product_id'>[]; total: string }) {
  return (
    <div>
      <ul className="flex flex-col divide-y divide-[#f0f1f6]">
        {items.map(({ price, ...item }) => (
          <li key={item.id} className="flex items-start justify-between gap-3 py-3 text-sm">
            <span className="min-w-0">
              <span className="block font-semibold break-words">{item.product_name}</span>
              <span className="text-xs text-[#5d6979]">{describePriced({ ...item, price: Number(price) })}</span>
            </span>
            <span className="shrink-0 font-semibold">{formatRupiahWithPrefix(pricedTotal({ ...item, price: Number(price) }))}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between gap-3 border-t border-[#ebedf3] pt-3 font-bold">
        <span>Total</span>
        <span className="text-[#4350c4]">{formatRupiahWithPrefix(Number(total))}</span>
      </p>
    </div>
  )
}
