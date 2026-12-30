import type { PromoUsage, TradePromo } from '../../api/tradePromo'
import CheckIcon from '../../icon/CheckIcon'
import { formatQuantity } from '../../utils/quantity'
import { CLAIM_STATE, claimedBenefit, formatBenefit, usedBenefit } from '../trade-promo/promoText'

type ClaimOrdersFieldProps = {
  promo: Pick<TradePromo, 'form' | 'free_product'>
  /** Unit of what the customer bought */
  unit: string
  usages: PromoUsage[]
  canClaim: (usage: PromoUsage) => boolean
  value: string[]
  onChange: (ids: string[]) => void
}

/** Tick the Sales Orders to claim. One that cannot be claimed yet stays in sight, with the reason */
export function ClaimOrdersField({ promo, unit, usages, canClaim, value, onChange }: ClaimOrdersFieldProps) {
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id])
  return (
    <div className="flex max-h-[340px] w-full flex-col overflow-y-auto overscroll-contain rounded-xl border border-[#ebedf1] bg-white">
      {usages.map((usage) => {
        const isOpen = canClaim(usage)
        const checked = value.includes(usage.id)
        return (
          <button
            key={usage.id}
            type="button"
            role="checkbox"
            aria-checked={checked}
            disabled={!isOpen}
            onClick={() => toggle(usage.id)}
            className="flex w-full shrink-0 items-center gap-3 border-b border-[#f0f1f5] px-4 py-3 text-left text-[13px] leading-[1.4] last:border-b-0 disabled:opacity-55"
          >
            <span className={`flex size-5 shrink-0 items-center justify-center rounded ${checked ? 'bg-[#4e5bd6] text-white' : 'border border-[#cbced2] bg-white'}`}>{checked && <CheckIcon size={13} />}</span>
            <span className="min-w-0 flex-1 break-words">
              <span className="block font-semibold text-[#20242d]">{usage.so_no}</span>
              <span className="text-[#6a7789]">{isOpen ? `${usage.customer}, ${formatQuantity(usage.bought_quantity)} ${unit}` : `${usage.customer}, ${CLAIM_STATE[usage.claim.state].label.toLowerCase()}`}</span>
            </span>
            <span className="shrink-0 font-semibold text-[#20242d]">{formatBenefit(promo, isOpen ? claimedBenefit(promo, usage) : usedBenefit(promo, usage))}</span>
          </button>
        )
      })}
    </div>
  )
}
