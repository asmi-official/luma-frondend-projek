import type { MenuProduct } from '../../api/customerMenu'

export type MenuGroup = { category: string; products: MenuProduct[] }

/** The products to show, per category; `category` null = every category */
export function groupMenu(products: MenuProduct[], search: string, category: string | null): MenuGroup[] {
  const keyword = search.trim().toLowerCase()
  const groups = new Map<string, MenuProduct[]>()
  for (const product of products) {
    if (category !== null && product.category !== category) continue
    if (!`${product.name} ${product.description ?? ''}`.toLowerCase().includes(keyword)) continue
    groups.set(product.category, [...(groups.get(product.category) ?? []), product])
  }
  return [...groups].map(([name, items]) => ({ category: name, products: items }))
}
