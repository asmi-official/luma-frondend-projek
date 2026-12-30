import { useWatch, type Control } from 'react-hook-form'
import type { ProductFormValues } from '../../pages/product/types'
import { describeProfit, getProfit, profitColor } from './productCost'
import { useProductCost } from './useProductCost'

type ProfitLineProps = { control: Control<ProductFormValues>; /** bulk = what other businesses pay, per unit also when it is sold per karton */ priceField: 'sell_price' | 'bulk_price'; productId?: string }

/** What is left of the price after the cost, while the form is being filled in */
export default function ProfitLine({ control, priceField, productId }: ProfitLineProps) {
  const [typed, unit, pack, packPrice, isPackOnly] = useWatch({ control, name: [priceField, 'unit', 'pack', 'pack_price', 'is_pack_only'] })
  const price = priceField === 'bulk_price' && pack?.size && isPackOnly ? packPrice / pack.size : typed
  const { cost, isEstimate } = useProductCost(control, productId)
  const profit = getProfit(cost, price)
  if (!profit) return null
  return (
    <p className="flex w-full justify-between gap-3 text-[13px] leading-[1.5] text-[#6a7789]">
      <span className="min-w-0 break-words">
        Per 1 {unit || 'produk'}
        {isEstimate && ' (perkiraan)'}
      </span>
      <span className={`shrink-0 font-semibold ${profitColor(profit, isEstimate)}`}>{describeProfit(profit)}</span>
    </p>
  )
}
