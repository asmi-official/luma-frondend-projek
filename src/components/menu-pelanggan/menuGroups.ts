import type { MenuProduct } from '../../api/customerMenu'

export type MenuGroup = { category: string; products: MenuProduct[] }

/** Picked like a category, but shows the products with a promo from every category */
export const PROMO_FILTER = '#promo'

/** The products to show, per category; `category` null = every category */
export function groupMenu(products: MenuProduct[], search: string, category: string | null): MenuGroup[] {
  const keyword = search.trim().toLowerCase()
  const groups = new Map<string, MenuProduct[]>()
  for (const product of products) {
    if (category === PROMO_FILTER ? !product.promo : category !== null && product.category !== category) continue
    if (!`${product.name} ${product.description ?? ''}`.toLowerCase().includes(keyword)) continue
    groups.set(product.category, [...(groups.get(product.category) ?? []), product])
  }
  return [...groups].map(([name, items]) => ({ category: name, products: items }))
}
