import type { MenuProduct } from '../../api/customerMenu'
import { getOrderTotals } from '../../pages/kasir/types'

/** The most portions of one product in an order; the menu does not tell customers the real stock */
export const MAX_PORTIONS = 99

/** Portions per product id */
export type MenuQuantities = Record<string, number>

export type MenuOrderLine = { product: MenuProduct; quantity: number }

/** Sets a product's portions; zero takes it out of the order */
export function withQuantity(quantities: MenuQuantities, productId: string, quantity: number): MenuQuantities {
  const { [productId]: _previous, ...others } = quantities
  return quantity > 0 ? { ...others, [productId]: Math.min(quantity, MAX_PORTIONS) } : others
}

/** The order at today's menu: products that were sold out or removed since they were picked drop out */
export function summarizeOrder(products: MenuProduct[], quantities: MenuQuantities, taxRate: number) {
  const lines: MenuOrderLine[] = products
    .filter((product) => product.is_available && quantities[product.id] > 0)
    .map((product) => ({ product, quantity: quantities[product.id] }))
  const sum = (amount: (line: MenuOrderLine) => number) => lines.reduce((total, line) => total + amount(line), 0)

  return {
    lines,
    portions: sum((line) => line.quantity),
    savings: sum(({ product, quantity }) => (product.normal_price - product.price) * quantity),
    ...getOrderTotals(sum(({ product, quantity }) => product.price * quantity), taxRate),
  }
}
