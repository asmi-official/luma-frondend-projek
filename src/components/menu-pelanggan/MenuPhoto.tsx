import type { MenuProduct } from '../../api/customerMenu'
import ProductThumbnail from '../global/ProductThumbnail'

/** The product's photo with its Promo or Habis mark; `className` sets the shape */
export default function MenuPhoto({ product, className }: { product: MenuProduct; className: string }) {
  const { name, photo_url, price, normal_price, is_available } = product
  const mark = !is_available ? { label: 'Habis', color: 'bg-[#20242d]' } : price < normal_price ? { label: 'Promo', color: 'bg-[#d1293d]' } : null

  return (
    <div className="relative">
      <ProductThumbnail src={photo_url} alt={name} iconSize={32} className={`w-full ${className} ${is_available ? '' : 'opacity-50 grayscale'}`} />
      {mark && (
        <span className={`absolute top-2 left-2 rounded-full px-2.5 py-0.5 text-[11px] leading-[1.5] font-semibold text-white ${mark.color}`}>{mark.label}</span>
      )}
    </div>
  )
}
