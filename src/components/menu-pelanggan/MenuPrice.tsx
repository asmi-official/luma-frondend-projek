import type { MenuProduct } from '../../api/customerMenu'
import { formatRupiahWithPrefix } from '../../utils/currency'

/** The price to pay, with the normal price struck through during a promo */
export default function MenuPrice({ product, className = 'text-[15px]' }: { product: MenuProduct; className?: string }) {
  const { price, normal_price, is_available } = product

  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className={`font-semibold ${className} ${is_available ? 'text-[#4e5bd6]' : 'text-[#6a7789]'}`}>{formatRupiahWithPrefix(price)}</span>
      {price < normal_price && <span className="text-xs text-[#6a7789] line-through">{formatRupiahWithPrefix(normal_price)}</span>}
    </p>
  )
}
