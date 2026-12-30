import type { SalesOrderItem } from '../../api/salesOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { describePacked, describePriced, pricedTotal } from '../../utils/pack'

type Item = Omit<SalesOrderItem, 'product_id'>

const paidFor = ({ quantity, price }: Item) => pricedTotal({ quantity, price: Number(price) })
const normallyPaid = ({ quantity, price, normal_price }: Item) => pricedTotal({ quantity, price: Number(normal_price ?? price) })

/** The products of a Sales Order with their amounts and the total; for the buyer and the supplier */
export default function OrderItems({ items, total, discount_amount }: { items: Item[]; total: string; /** Next to a promo */ discount_amount: string }) {
  const subtotal = items.reduce((sum, item) => sum + normallyPaid(item), 0)
  const extra = Number(discount_amount)
  const promo = subtotal - Number(total) - extra
  const hasPromo = items.some(({ normal_price }) => normal_price !== null)

  return (
    <div>
      <ul className="flex flex-col divide-y divide-[#f0f1f6]">
        {items.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-3 py-3 text-sm">
            <span className="min-w-0">
              <span className="block font-semibold break-words">{item.product_name}</span>
              <span className="text-xs text-[#5d6979]">{item.is_bonus ? describePacked(item) : describePriced({ ...item, price: Number(item.normal_price ?? item.price) })}</span>
            </span>
            {item.is_bonus ? (
              <span className="shrink-0 font-semibold text-[#149042]">Gratis</span>
            ) : (
              <span className="shrink-0 font-semibold">{formatRupiahWithPrefix(hasPromo ? normallyPaid(item) : paidFor(item))}</span>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-1.5 border-t border-[#ebedf3] pt-3 text-sm">
        {(hasPromo || extra > 0) && <TotalRow label="Subtotal" value={formatRupiahWithPrefix(subtotal)} />}
        {hasPromo && <TotalRow label="Potongan promo" value={`-${formatRupiahWithPrefix(promo)}`} />}
        {extra > 0 && <TotalRow label="Potongan" value={`-${formatRupiahWithPrefix(extra)}`} />}
        <p className="flex justify-between gap-3 text-base font-bold">
          <span>Total</span>
          <span className="text-[#4350c4]">{formatRupiahWithPrefix(Number(total))}</span>
        </p>
      </div>
    </div>
  )
}

const TotalRow = ({ label, value }: { label: string; value: string }) => (
  <p className="flex justify-between gap-3">
    <span className="text-[#5d6979]">{label}</span>
    <span className="font-semibold">{value}</span>
  </p>
)
