import type { BonusShare, SharedPart } from '../../api/bonusShare'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'

/** "Potongan harga" when it is money */
export const partName = ({ name }: Pick<SharedPart, 'name'>) => name ?? 'Potongan harga'

export const partAmount = ({ quantity, unit, amount }: Pick<SharedPart, 'quantity' | 'unit' | 'amount'>) => (quantity === null ? formatRupiahWithPrefix(amount ?? 0) : `${formatQuantity(quantity)} ${unit}`)

/** "10 pcs Botol 30 ml dan potongan Rp 50.000" */
export const describeParts = (parts: Pick<SharedPart, 'name' | 'unit' | 'quantity' | 'amount'>[]) =>
  parts.map((part) => (part.quantity === null ? `potongan ${partAmount(part)}` : `${partAmount(part)} ${part.name}`)).join(' dan ')

/** What one customer got, per Sales Order; what waits for the next one is apart */
export function groupShares(shares: BonusShare[]) {
  const groups = new Map<string, BonusShare[]>()
  shares.forEach((share) => {
    const key = share.sales_order?.id ?? share.customer_phone
    groups.set(key, [...(groups.get(key) ?? []), share])
  })
  return [...groups].map(([key, parts]) => ({ key, customer: parts[0].customer_name, sales_order: parts[0].sales_order, parts }))
}

export const sumAmounts = (parts: Pick<SharedPart, 'amount'>[]) => parts.reduce((sum, { amount }) => sum + (amount ?? 0), 0)
