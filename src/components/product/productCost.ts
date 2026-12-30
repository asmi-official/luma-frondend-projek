import type { Product } from '../../api/product'
import { formatMoney } from '../../utils/currency'

export type Profit = { amount: number; percent: number }

/** null while the cost or the price is not known, because a profit of the full price would be wrong */
export const getProfit = (cost: number, price: number): Profit | null =>
  cost > 0 && price > 0 ? { amount: price - cost, percent: Math.round(((price - cost) / price) * 100) } : null

/** What it is sold for: the retail price, or the bulk price when it is only sold to other businesses */
export const productPrice = ({ sell_price, bulk_price, pack_price, pack_size }: Pick<Product, 'sell_price' | 'bulk_price'> & Partial<Pick<Product, 'pack_price' | 'pack_size'>>, isBulk: boolean) =>
  (isBulk ? 0 : Number(sell_price)) || Number(bulk_price ?? 0) || (pack_price && pack_size ? Number(pack_price) / pack_size : 0)

export const describeProfit = ({ amount, percent }: Profit) =>
  amount < 0 ? `Rugi ${formatMoney(-amount)}` : `Untung ${formatMoney(amount)} (${percent}%)`

/** Why the automatic cost is not up to date; null when nothing is wrong or the cost is typed */
export function costProblem({ auto_cost, unpriced_materials }: Pick<Product, 'auto_cost' | 'unpriced_materials'>) {
  if (!auto_cost || unpriced_materials === undefined) return null
  if (unpriced_materials === null) return 'Belum punya bahan'
  return unpriced_materials.length > 0 ? `Harga ${unpriced_materials.length} bahan belum ada` : null
}

/** Green for a profit, red for a loss, neutral while the cost is an estimate */
export const profitColor = ({ amount }: Profit, isEstimate: boolean) =>
  amount < 0 ? 'text-[#d1293d]' : isEstimate ? 'text-[#20242d]' : 'text-[#149042]'

/** Twice or half the old cost usually means a mistyped portion */
export const isBigDifference = (from: number, to: number) => from > 0 && (to >= from * 2 || to <= from / 2)
