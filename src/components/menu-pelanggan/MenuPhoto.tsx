import type { MenuProduct } from '../../api/customerMenu'
import PhotoOverlay from '../global/PhotoOverlay'
import ProductThumbnail from '../global/ProductThumbnail'
import PromoBadge from '../global/PromoBadge'
import { promoLabel } from './menuPromo'

/** The product's photo with its Promo or Habis mark; `className` sets the shape */
export default function MenuPhoto({ product, className }: { product: MenuProduct; className: string }) {
  const { name, photo_url, promo, is_available } = product
  return (
    <div className="relative">
      <ProductThumbnail src={photo_url} alt={name} iconSize={is_available ? 32 : 0} className={`w-full ${className}`} />
      {!is_available ? (
        <PhotoOverlay>
          <span className="text-sm font-semibold">Habis</span>
        </PhotoOverlay>
      ) : (
        promo && <PromoBadge label={promoLabel(promo)} />
      )}
    </div>
  )
}
