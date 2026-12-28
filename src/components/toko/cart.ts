import type { Shop, ShopBranch, ShopProduct } from '../../api/shop'
import type { CartQuantities } from '../../store/cartStore'

/** The largest quantity the API takes for one product */
export const MAX_UNITS = 10_000_000

export type CartLine = { product: ShopProduct; quantity: number }

export type CartBranch = { branch: ShopBranch; lines: CartLine[] }

/** How much one tap adds: 500 goes per 100, 1.000 per 1.000, 5 per 1 */
export const quantityStep = (minOrder: number) => 10 ** Math.floor(Math.log10(Math.max(1, minOrder)))

/** What was typed, brought within what the supplier accepts */
export const clampQuantity = (quantity: number, minOrder: number) => Math.min(MAX_UNITS, Math.max(minOrder, Math.floor(quantity) || minOrder))

/** The cart at today's catalogue: products that are no longer sold drop out, and a raised minimum order is followed */
export function summarizeCart({ branches, products }: Shop, quantities: CartQuantities) {
  const lines: CartLine[] = products
    .filter((product) => quantities[product.id] > 0)
    .map((product) => ({ product, quantity: clampQuantity(quantities[product.id], product.min_order) }))
  const groups: CartBranch[] = branches
    .map((branch) => ({ branch, lines: lines.filter(({ product }) => product.company_id === branch.id) }))
    .filter((group) => group.lines.length > 0)
  // In cents, like the API, so prices with decimals add up to the same total
  const total = Math.round(lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0) * 100) / 100
  return { lines, groups, total }
}

/** The products to show; null = every branch or category */
export function filterProducts(products: ShopProduct[], { search, branchId, category }: { search: string; branchId: string | null; category: string | null }) {
  const keyword = search.trim().toLowerCase()
  return products.filter(
    (product) =>
      (branchId === null || product.company_id === branchId) &&
      (category === null || product.category === category) &&
      `${product.name} ${product.description ?? ''}`.toLowerCase().includes(keyword),
  )
}
