import { useWatch, type Control } from 'react-hook-form'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import { calculatePromoPrice, formatPromoBenefit } from '../../../pages/data-master/event-promo/format'
import type { PromoFormValues, PromoProduct } from '../../../pages/data-master/event-promo/types'
import { formatRupiahWithPrefix } from '../../../utils/currency'
import ProductThumbnail from '../../global/ProductThumbnail'

/** The old and new price of every product the promo already changes */
export default function PromoPreview({ control }: { control: Control<PromoFormValues> }) {
  const [products, discountType, discountValue, specialPrices] = useWatch({
    control,
    name: ['products', 'discountType', 'discountValue', 'specialPrices'],
  })

  // The value the promo applies to a product: its own special price, or the shared discount
  const getAppliedValue = (product: PromoProduct) =>
    discountType === 'special_price' ? (specialPrices[product.id] ?? 0) : discountValue

  const previewProducts = products.filter((product) => getAppliedValue(product) > 0)
  if (previewProducts.length === 0) return null

  const benefit = formatPromoBenefit(discountType, discountValue)

  return (
    <div className="flex w-full flex-col gap-2">
      <p className="text-xs leading-[1.4] font-medium text-[#20242d]">Preview Promo</p>

      <div className="flex max-h-[320px] w-full flex-wrap gap-3 overflow-y-auto">
        {previewProducts.map((product) => (
          <div
            key={product.id}
            className="flex w-full items-center gap-2 rounded-xl border border-[#c9e8d4] sm:w-auto bg-[#e9f6f1] px-4 py-3"
          >
            <ProductThumbnail src={product.photoUrl} className="size-12 rounded-[10px]" placeholderClassName="bg-white/60" iconSize={20} />

            <div className="flex min-w-0 flex-col gap-1">
              <p className="flex flex-wrap items-center gap-x-1">
                <span className="text-sm leading-[1.4] font-semibold text-[#20242d]">{product.name}</span>
                <span className="text-xs leading-[1.4] font-semibold text-[#149042]">
                  <span className="text-[#20242d]">(</span>
                  {benefit}
                  <span className="text-[#20242d]">)</span>
                </span>
              </p>
              <p className="flex items-end gap-1 text-xs leading-[1.4] whitespace-nowrap">
                <span className="text-[#8f99a7] line-through">{formatRupiahWithPrefix(product.price)}</span>
                <DynamicLucideIcon name="arrow-right" size={16} className="text-[#149042]" />
                <span className="font-semibold text-[#149042]">
                  {formatRupiahWithPrefix(calculatePromoPrice(product.price, discountType, getAppliedValue(product)))}
                </span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
