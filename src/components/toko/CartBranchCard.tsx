import { Store } from 'lucide-react'
import type { CartPromo } from '../../api/shop'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ProductThumbnail from '../global/ProductThumbnail'
import { offersOf, type CartBranch, type OrderAmount } from './cart'
import CartPromoRow from './CartPromoRow'
import ProductAmount, { describeOffer } from './ProductAmount'

type CartBranchCardProps = { group: CartBranch; promo: CartPromo | undefined; onAmountChange: (productId: string, amount: OrderAmount) => void }

/** What is ordered from one branch; it becomes one Sales Order */
export default function CartBranchCard({ group: { branch, lines }, promo, onAmountChange }: CartBranchCardProps) {
  return (
    <section className="rounded-[18px] bg-white p-4 shadow-[0_6px_18px_#4350c412]">
      <h2 className="flex items-center gap-2 border-b border-[#f0f1f6] pb-3 text-sm font-semibold">
        <Store size={16} className="shrink-0" />
        <span className="truncate">{branch.name}</span>
      </h2>
      <ul className="flex flex-col divide-y divide-[#f0f1f6]">
        {lines.map(({ product, amount, total }) => (
          <li key={product.id} className="flex flex-wrap gap-x-3 gap-y-2 py-3 last:pb-0">
            <ProductThumbnail src={product.photo_url} iconSize={24} placeholderClassName="bg-[#eef0fb]" className="size-16 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm leading-[1.35] font-semibold">{product.name}</p>
              <p className="text-xs text-[#5d6979]">{describeOffer(product)}</p>
            </div>
            {/* Two units need the width of the photo too */}
            <div className={`flex w-full flex-wrap items-center justify-between gap-2 ${offersOf(product).length > 1 ? '' : 'pl-[76px]'}`}>
              <ProductAmount product={product} amount={amount} onChange={(next) => onAmountChange(product.id, next)} className={product.pack ? 'w-44' : 'w-36'} />
              <b className="ml-auto text-sm">{formatRupiahWithPrefix(total)}</b>
            </div>
          </li>
        ))}
      </ul>
      {promo && <CartPromoRow promo={promo} />}
    </section>
  )
}
