import { useState } from 'react'
import type { Product } from '../../api/product'
import { getNormalPrice, getOrderTotals, getUnitPrice, type CartItem, type ProductPromos } from '../../pages/kasir/types'

/**
 * The order being built at the cashier. Quantities never go below 1 (use `remove`) or above the product's stock.
 * Promos are looked up on every render, so an open order follows a promo that starts or ends.
 */
export function useKasirCart(promos: ProductPromos, taxRate: number) {
  const [orderItems, setItems] = useState<CartItem[]>([])
  const items = orderItems.map((item) => ({ ...item, promo: promos.get(item.product.id) }))

  const quantityOf = (productId: string) => items.find((item) => item.product.id === productId)?.quantity ?? 0

  const add = (product: Product) =>
    setItems((current) => {
      const existing = current.find((item) => item.product.id === product.id)
      if (!existing) return product.stock > 0 ? [...current, { product, quantity: 1 }] : current
      if (existing.quantity >= product.stock) return current
      return current.map((item) => (item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
    })

  const changeQuantity = (productId: string, delta: number) =>
    setItems((current) =>
      current.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(item.product.stock, Math.max(1, item.quantity + delta)) }
          : item,
      ),
    )

  const remove = (productId: string) => setItems((current) => current.filter((item) => item.product.id !== productId))

  const clear = () => setItems([])

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const { subtotal, tax, total } = getOrderTotals(
    items.reduce((sum, item) => sum + getUnitPrice(item) * item.quantity, 0),
    taxRate,
  )
  const savings = items.reduce((sum, item) => sum + (getNormalPrice(item.product) - getUnitPrice(item)) * item.quantity, 0)

  return {
    items,
    itemCount,
    /** After promos */
    subtotal,
    /** Taken off by promos, already out of the subtotal */
    savings,
    /** Percent, set per branch */
    taxRate,
    tax,
    /** Subtotal + tax */
    total,
    quantityOf,
    add,
    increase: (productId: string) => changeQuantity(productId, 1),
    decrease: (productId: string) => changeQuantity(productId, -1),
    remove,
    clear,
  }
}

export type KasirCartState = ReturnType<typeof useKasirCart>
