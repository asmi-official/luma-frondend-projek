import { Store } from 'lucide-react'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import ProductThumbnail from '../global/ProductThumbnail'
import type { CartBranch } from './cart'
import QuantityInput from './QuantityInput'

/** What is ordered from one branch; it becomes one Sales Order */
export default function CartBranchCard({ group: { branch, lines }, onQuantityChange }: { group: CartBranch; onQuantityChange: (productId: string, quantity: number) => void }) {
  return (
    <section className="rounded-[18px] bg-white p-4 shadow-[0_6px_18px_#4350c412]">
      <h2 className="flex items-center gap-2 border-b border-[#f0f1f6] pb-3 text-sm font-semibold">
        <Store size={16} className="shrink-0" />
        <span className="truncate">{branch.name}</span>
      </h2>
      <ul className="flex flex-col divide-y divide-[#f0f1f6]">
        {lines.map(({ product, quantity }) => (
          <li key={product.id} className="flex gap-3 py-3 last:pb-0">
            <ProductThumbnail src={product.photo_url} iconSize={24} placeholderClassName="bg-[#eef0fb]" className="size-16 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm leading-[1.35] font-semibold">{product.name}</p>
              <p className="text-xs text-[#5d6979]">
                {formatRupiahWithPrefix(product.price)} / {product.unit}, min. {formatNumber(product.min_order)}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <QuantityInput productName={product.name} minOrder={product.min_order} quantity={quantity} onChange={(next) => onQuantityChange(product.id, next)} className="w-36" />
                <b className="text-sm">{formatRupiahWithPrefix(product.price * quantity)}</b>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
