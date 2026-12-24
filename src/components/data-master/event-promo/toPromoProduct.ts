import type { Product } from '../../../api/product'
import type { PromoProduct } from '../../../pages/data-master/event-promo/types'

export function toPromoProduct(product: Product): PromoProduct {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    price: Number(product.sell_price),
    photoUrl: product.photo_url,
  }
}
