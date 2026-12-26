import type { MenuProduct } from '../../api/customerMenu'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ProductThumbnail from '../global/ProductThumbnail'

export default function MenuProductCard({ product }: { product: MenuProduct }) {
  const { name, description, photo_url, price, normal_price, is_available } = product
  const isPromo = price < normal_price

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-[#f0f1f5] bg-white">
      <div className="relative">
        <ProductThumbnail src={photo_url} alt={name} iconSize={32} className={`aspect-square w-full ${is_available ? '' : 'opacity-50 grayscale'}`} />
        {isPromo && is_available && (
          <span className="absolute top-2 left-2 rounded-full bg-[#d1293d] px-2.5 py-0.5 text-[11px] leading-[1.5] font-semibold text-white">Promo</span>
        )}
        {!is_available && (
          <span className="absolute top-2 left-2 rounded-full bg-[#20242d] px-2.5 py-0.5 text-[11px] leading-[1.5] font-semibold text-white">Habis</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm leading-[1.35] font-semibold text-[#20242d]">{name}</h3>
        {description && <p className="line-clamp-2 text-xs leading-[1.45] text-[#6a7789]">{description}</p>}
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
          <span className={`text-[15px] font-semibold ${is_available ? 'text-[#4e5bd6]' : 'text-[#6a7789]'}`}>{formatRupiahWithPrefix(price)}</span>
          {isPromo && <span className="text-xs text-[#6a7789] line-through">{formatRupiahWithPrefix(normal_price)}</span>}
        </div>
      </div>
    </li>
  )
}
