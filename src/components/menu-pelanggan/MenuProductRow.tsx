import type { MenuProduct } from '../../api/customerMenu'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ProductThumbnail from '../global/ProductThumbnail'

export default function MenuProductRow({ product }: { product: MenuProduct }) {
  const { name, description, photo_url, price, normal_price, is_available } = product
  const isPromo = price < normal_price

  return (
    <li className="flex gap-3 rounded-2xl border border-[#f0f1f5] bg-white p-3">
      <ProductThumbnail src={photo_url} alt={name} iconSize={26} className={`size-[92px] rounded-xl ${is_available ? '' : 'opacity-50 grayscale'}`} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="text-[15px] leading-[1.35] font-semibold text-[#20242d]">{name}</h3>
        {description && <p className="line-clamp-2 text-[13px] leading-[1.4] text-[#6a7789]">{description}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className={`text-[15px] font-semibold ${is_available ? 'text-[#4e5bd6]' : 'text-[#8f99a7]'}`}>{formatRupiahWithPrefix(price)}</span>
          {isPromo && <span className="text-xs text-[#6a7789] line-through">{formatRupiahWithPrefix(normal_price)}</span>}
          {isPromo && <span className="rounded-full bg-[#d1293d] px-2 py-0.5 text-[11px] font-semibold text-white">Promo</span>}
          {!is_available && <span className="rounded-full bg-[#fdecee] px-2 py-0.5 text-[11px] font-semibold text-[#d1293d]">Habis</span>}
        </div>
      </div>
    </li>
  )
}
