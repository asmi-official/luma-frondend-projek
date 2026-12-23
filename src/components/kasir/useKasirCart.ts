import { useState } from 'react'
import type { Product } from '../../api/product'
import { getOrderTotals, getUnitPrice, type CartItem } from '../../pages/kasir/types'

/**
 * The order being built at the cashier. Quantities never go below 1 (use `remove`) or above what can still be sold.
 * Products that share an ingredient are each limited on their own; the server checks the order as a whole.
 */
export function useKasirCart() {
  const [items, setItems] = useState<CartItem[]>([])

  const quantityOf = (productId: string) => items.find((item) => item.product.id === productId)?.quantity ?? 0

  const add = (product: Product) =>
    setItems((current) => {
      const existing = current.find((item) => item.product.id === product.id)
      if (!existing) return product.available_stock > 0 ? [...current, { product, quantity: 1 }] : current
      if (existing.quantity >= product.available_stock) return current
      return current.map((item) => (item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
    })

  const changeQuantity = (productId: string, delta: number) =>
    setItems((current) =>
      current.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.max(1, Math.min(item.product.available_stock, item.quantity + delta)) }
          : item,
      ),
    )

  const remove = (productId: string) => setItems((current) => current.filter((item) => item.product.id !== productId))

  const clear = () => setItems([])

  /** Replaces the products with fresh ones (price, stock), keeping the ordered quantities */
  const refreshProducts = (products: Product[]) =>
    setItems((current) =>
      current.map((item) => ({ ...item, product: products.find((product) => product.id === item.product.id) ?? item.product })),
    )

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const { subtotal, tax, total } = getOrderTotals(
    items.reduce((sum, item) => sum + getUnitPrice(item.product) * item.quantity, 0),
  )

  return {
    items,
    itemCount,
    subtotal,
    tax,
    /** Subtotal + PPN */
    total,
    quantityOf,
    add,
    increase: (productId: string) => changeQuantity(productId, 1),
    decrease: (productId: string) => changeQuantity(productId, -1),
    remove,
    clear,
    refreshProducts,
  }
}

export type KasirCartState = ReturnType<typeof useKasirCart>
