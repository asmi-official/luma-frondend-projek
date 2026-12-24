import type { ReactNode } from 'react'
import { formatTaxLabel } from '../../pages/kasir/types'
import { formatRupiahWithPrefix } from '../../utils/currency'

type OrderTotalsProps = {
  /** After promos */
  subtotal: number
  /** Taken off by promos */
  discount: number
  /** Percent; without tax the row is left out */
  taxRate: number
  tax: number
  total: number
  /** The money did not come in, or went back */
  isVoid?: boolean
  /** Next to the tax, e.g. a link to change it */
  taxAction?: ReactNode
}

/** Subtotal, promo, tax and total, the same at the cashier and in the history */
export function OrderTotals({ subtotal, discount, taxRate, tax, total, isVoid = false, taxAction }: OrderTotalsProps) {
  return (
    <div className="flex flex-col gap-3 text-sm leading-[1.4]">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[#8f99a7]">Subtotal</span>
          <span className="text-[#20242d]">{formatRupiahWithPrefix(subtotal)}</span>
        </div>
        {discount > 0 && (
          <div className="flex items-center justify-between text-[#149042]">
            <span>Hemat dari promo</span>
            <span>{formatRupiahWithPrefix(discount)}</span>
          </div>
        )}
        {(taxRate > 0 || taxAction) && (
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-[#8f99a7]">
              {taxRate > 0 ? formatTaxLabel(taxRate) : 'Pajak'}
              {taxAction}
            </span>
            <span className="text-[#20242d]">{formatRupiahWithPrefix(tax)}</span>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-dashed border-[#e4e6ed] pt-3 text-base font-semibold">
        <span className="text-[#20242d]">Total</span>
        <span className={isVoid ? 'text-[#8f99a7] line-through' : 'text-[#4e5bd6]'}>{formatRupiahWithPrefix(total)}</span>
      </div>
    </div>
  )
}
