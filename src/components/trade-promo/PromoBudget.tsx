import type { TradePromoDetail } from '../../api/tradePromo'
import { claimableUsages, describeBudget, formatBenefit, sumClaims } from './promoText'

/** How much of the promo is used, and what can be asked back from the supplier now */
export function PromoBudget({ promo }: { promo: TradePromoDetail }) {
  const { used, budget, funded_by } = promo
  const facts: [string, string][] = [
    ['Limit', describeBudget(promo)],
    ['Terpakai', formatBenefit(promo, used.spent)],
    ...(funded_by === 'supplier' ? [['Bisa diklaim', formatBenefit(promo, sumClaims(promo, claimableUsages(promo)))] as [string, string]] : []),
    ...(used.rest === null ? [] : [['Sisa limit', formatBenefit(promo, used.rest)] as [string, string]]),
  ]
  return (
    <div className="flex w-full flex-col gap-3">
      <dl className="grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col gap-1 rounded-xl border border-[#ebedf1] bg-white px-4 py-3 leading-[1.4]">
            <dt className="text-xs text-[#6a7789]">{label}</dt>
            <dd className="text-base font-semibold break-words text-[#20242d]">{value}</dd>
          </div>
        ))}
      </dl>
      {budget !== null && (
        <div role="progressbar" aria-label="Limit terpakai" aria-valuenow={used.spent} aria-valuemin={0} aria-valuemax={budget} className="h-1.5 w-full overflow-hidden rounded-full bg-[#ebedf1]">
          <div className="h-full rounded-full bg-[#4e5bd6]" style={{ width: `${Math.min(100, (used.spent / budget) * 100)}%` }} />
        </div>
      )}
    </div>
  )
}
