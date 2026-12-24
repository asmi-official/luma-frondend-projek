import type { CreatePromoPayload, Promo } from '../../../api/promo'
import { PROMO_DISCOUNT_TYPE_DESCRIPTION, PROMO_DISCOUNT_TYPE_TITLE, type PromoFormValues, type PromoProduct } from './types'

export const newPromoValues: PromoFormValues = {
  name: '',
  description: '',
  products: [],
  discountType: 'percentage',
  discountValue: 0,
  specialPrices: {},
  startDate: '',
  endDate: '',
  useTime: false,
  startTime: '',
  endTime: '',
}

export function savedPromoValues(promo: Promo): PromoFormValues {
  const isSpecialPrice = promo.discount_type === 'special_price'
  return {
    name: promo.name,
    description: promo.description ?? '',
    products: promo.products.map((product) => ({
      id: product.id,
      name: product.name,
      category: product.category,
      price: Number(product.sell_price),
      photoUrl: product.photo_url,
    })),
    discountType: promo.discount_type,
    discountValue: isSpecialPrice ? 0 : Number(promo.discount_value),
    // For a special price promo each product's own price is kept in its promo_discount
    specialPrices: isSpecialPrice
      ? Object.fromEntries(promo.products.map((product) => [product.id, Number(product.promo_discount ?? 0)]))
      : {},
    startDate: promo.start_date,
    endDate: promo.end_date,
    useTime: Boolean(promo.start_time && promo.end_time),
    startTime: promo.start_time?.slice(0, 5) ?? '',
    endTime: promo.end_time?.slice(0, 5) ?? '',
  }
}

// What is stored per product: its own special price, else the rupiah off its price (percentage of it, or the fixed amount)
function promoDiscountOf(product: PromoProduct, { discountType, discountValue, specialPrices }: PromoFormValues) {
  if (discountType === 'special_price') return specialPrices[product.id] ?? 0
  return discountType === 'percentage' ? Math.round((product.price * discountValue) / 100) : discountValue
}

/** The part of the payload that is the same for a new and an edited promo */
export const toPromoPayload = (values: PromoFormValues): Omit<CreatePromoPayload, 'company_id' | 'start_date' | 'start_time' | 'end_time'> => ({
  name: values.name.trim(),
  description: values.description.trim(),
  discount_type: values.discountType,
  // A special price promo has no shared value, so its title is sent instead
  discount_value: values.discountType === 'special_price' ? PROMO_DISCOUNT_TYPE_TITLE.special_price : String(values.discountValue),
  discount_text: PROMO_DISCOUNT_TYPE_TITLE[values.discountType],
  discount_description: PROMO_DISCOUNT_TYPE_DESCRIPTION[values.discountType],
  end_date: values.endDate,
  products: values.products.map((product) => ({ id: product.id, promo_discount: promoDiscountOf(product, values) })),
})
