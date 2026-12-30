import type { OrderItemPayload, Shop, ShopBranch, ShopProduct } from '../../api/shop'
import { PROMO_FILTER } from '../menu-pelanggan/menuGroups'
import { capitalize, formatPacked } from '../../utils/pack'
import { formatNumber } from '../../utils/currency'

/** The largest quantity the API takes for one product */
export const MAX_UNITS = 10_000_000

/** How much of one product is ordered: whole karton, and loose units beside them. Each has its own price */
export type OrderAmount = { packs: number; loose: number }

/** Per product id */
export type CartAmounts = Record<string, OrderAmount>

export type CartLine = { product: ShopProduct; amount: OrderAmount; total: number }

export type CartBranch = { branch: ShopBranch; lines: CartLine[] }

export const NOTHING: OrderAmount = { packs: 0, loose: 0 }

/** How much one tap adds: 500 goes per 100, 1.000 per 1.000, 5 per 1 */
export const quantityStep = (minOrder: number) => 10 ** Math.floor(Math.log10(Math.max(1, minOrder)))

/** What was typed, brought within what the supplier accepts */
export const clampQuantity = (quantity: number, minOrder: number, max = MAX_UNITS) => Math.min(max, Math.max(minOrder, Math.floor(quantity) || minOrder))

const minPacks = ({ min_order, pack }: ShopProduct, loose = 0) => Math.max(1, Math.ceil((min_order - loose) / pack!.size))

/** The least that can be ordered, in full karton where that fits, because those are cheaper */
export const minAmount = (product: ShopProduct): OrderAmount =>
  product.pack && (product.price === null || product.min_order % product.pack.size === 0) ? { packs: minPacks(product), loose: 0 } : { packs: 0, loose: product.min_order }

export const unitsOf = ({ pack }: ShopProduct, { packs, loose }: OrderAmount) => packs * (pack?.size ?? 0) + loose

/** An amount as the product is sold today: a karton can be gone from it, and a minimum order raised */
export function fitAmount(product: ShopProduct, { packs, loose }: OrderAmount): OrderAmount {
  const { pack, price, min_order } = product
  if (packs + loose === 0) return NOTHING
  if (!pack) return loose > 0 ? { packs: 0, loose: clampQuantity(loose, min_order) } : NOTHING
  if (price === null) return { packs: Math.max(minPacks(product), packs + Math.ceil(loose / pack.size)), loose: 0 }
  if (unitsOf(product, { packs, loose }) >= min_order) return { packs, loose }
  return loose === 0 ? { packs: minPacks(product), loose } : { packs, loose: min_order - packs * pack.size }
}

export const amountTotal = ({ pack, price }: ShopProduct, { packs, loose }: OrderAmount) => packs * (pack?.price ?? 0) + loose * (price ?? 0)

/** What the API needs, with the contents of the karton as they were shown */
export const toOrderItem = ({ product, amount: { packs, loose } }: CartLine): OrderItemPayload => ({
  product_id: product.id,
  ...(loose > 0 && { quantity: loose }),
  ...(packs > 0 && { packs, pack_size: product.pack!.size }),
})

/** "24 botol", or "1 karton" when it is only sold that way */
export const describeMinOrder = (product: ShopProduct) =>
  product.pack && product.price === null ? `${formatNumber(minPacks(product))} ${product.pack.unit}` : `${formatNumber(product.min_order)} ${product.unit}`

/** What the first tap adds: "1 karton" when that is the least, although 24 botol would do too */
export function describeFirst(product: ShopProduct) {
  const { packs } = minAmount(product)
  return packs > 0 ? `${formatNumber(packs)} ${product.pack!.unit}` : describeMinOrder(product)
}

export type Offer = { kind: keyof OrderAmount; unit: string; label: string; price: number; /** The contents of a karton */ contents: string | null }

/** Every unit a product is sold in, the karton first */
export const offersOf = ({ pack, price, unit }: ShopProduct): Offer[] => [
  ...(pack ? [{ kind: 'packs' as const, unit: pack.unit, label: capitalize(pack.unit), price: pack.price, contents: `${formatNumber(pack.size)} ${unit}` }] : []),
  ...(price !== null ? [{ kind: 'loose' as const, unit, label: capitalize(unit), price, contents: null }] : []),
]

/** Loose units that fill a karton and cost less that way. Null when there is nothing to gain */
export function packSuggestion({ pack, price, unit }: ShopProduct, { packs, loose }: OrderAmount) {
  if (!pack || price === null || loose < pack.size) return null
  const more = Math.floor(loose / pack.size)
  const saving = more * (pack.size * price - pack.price)
  if (saving <= 0) return null
  const text = `${formatNumber(loose)} ${unit} = ${formatPacked({ quantity: loose, unit, pack_unit: pack.unit, pack_size: pack.size })}`
  return { text, saving, amount: { packs: packs + more, loose: loose % pack.size } }
}

/** The cart at today's catalogue: products that are no longer sold drop out, and a raised minimum order is followed */
export function summarizeCart({ branches, products }: Shop, amounts: CartAmounts) {
  const lines: CartLine[] = products
    .map((product) => ({ product, amount: fitAmount(product, amounts[product.id] ?? NOTHING) }))
    .filter(({ amount }) => amount !== NOTHING)
    .map((line) => ({ ...line, total: amountTotal(line.product, line.amount) }))
  const groups: CartBranch[] = branches
    .map((branch) => ({ branch, lines: lines.filter(({ product }) => product.company_id === branch.id) }))
    .filter((group) => group.lines.length > 0)
  // In cents, like the API, so prices with decimals add up to the same total
  const total = Math.round(lines.reduce((sum, line) => sum + line.total, 0) * 100) / 100
  return { lines, groups, total }
}

/** The products to show; null = every branch or category */
export function filterProducts(products: ShopProduct[], { search, branchId, category }: { search: string; branchId: string | null; category: string | null }) {
  const keyword = search.trim().toLowerCase()
  return products.filter(
    (product) =>
      (branchId === null || product.company_id === branchId) &&
      (category === PROMO_FILTER ? product.promo !== null : category === null || product.category === category) &&
      `${product.name} ${product.description ?? ''}`.toLowerCase().includes(keyword),
  )
}
