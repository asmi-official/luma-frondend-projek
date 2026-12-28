import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** Units per product id */
export type CartQuantities = Record<string, number>

export type ShopCart = { name: string; quantities: CartQuantities }

type CartState = {
  /** Per shop id: every supplier gets its own order */
  carts: Record<string, ShopCart>
  /** Zero takes the product out; a cart without products is dropped */
  setQuantity: (shop: { id: string; name: string }, productId: string, quantity: number) => void
  clear: (shopId: string) => void
}

const without = <T>(record: Record<string, T>, key: string): Record<string, T> =>
  Object.fromEntries(Object.entries(record).filter(([name]) => name !== key))

/** The buyer's carts, remembered on this device so signing up halfway does not lose them */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      carts: {},
      setQuantity: ({ id, name }, productId, quantity) =>
        set(({ carts }) => {
          const others = without(carts[id]?.quantities ?? {}, productId)
          const quantities = quantity > 0 ? { ...others, [productId]: quantity } : others
          return { carts: Object.keys(quantities).length > 0 ? { ...carts, [id]: { name, quantities } } : without(carts, id) }
        }),
      clear: (shopId) => set(({ carts }) => ({ carts: without(carts, shopId) })),
    }),
    { name: 'shop_carts' },
  ),
)
