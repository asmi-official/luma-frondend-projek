import type { MenuProduct } from '../../api/customerMenu'
import PhotoOverlay from '../global/PhotoOverlay'
import ProductThumbnail from '../global/ProductThumbnail'

/** The product's photo with its Promo or Habis mark; `className` sets the shape */
export default function MenuPhoto({ product, className }: { product: MenuProduct; className: string }) {
  const { name, photo_url, price, normal_price, is_available } = product
  return (
    <div className="relative">
      <ProductThumbnail src={photo_url} alt={name} iconSize={is_available ? 32 : 0} className={`w-full ${className}`} />
      {!is_available ? (
        <PhotoOverlay>
          <span className="text-sm font-semibold">Habis</span>
        </PhotoOverlay>
      ) : (
        price < normal_price && (
          <span className="absolute top-2 left-2 rounded-full bg-[#d1293d] px-2.5 py-0.5 text-[11px] leading-[1.5] font-semibold text-white">Promo</span>
        )
      )}
    </div>
  )
}
