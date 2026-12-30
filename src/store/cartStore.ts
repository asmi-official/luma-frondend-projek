import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { NOTHING, type CartAmounts, type OrderAmount } from '../components/toko/cart'

export type ShopCart = { name: string; amounts: CartAmounts }

type CartState = {
  /** Per shop id: every supplier gets its own order */
  carts: Record<string, ShopCart>
  /** Nothing takes the product out; a cart without products is dropped */
  setAmount: (shop: { id: string; name: string }, productId: string, amount: OrderAmount) => void
  clear: (shopId: string) => void
}

const without = <T>(record: Record<string, T>, key: string): Record<string, T> =>
  Object.fromEntries(Object.entries(record).filter(([name]) => name !== key))

/** Carts saved before products were sold per karton only have a number of units per product */
type OldCarts = { carts: Record<string, { name: string; quantities: Record<string, number> }> }

const upgrade = ({ carts }: OldCarts): Pick<CartState, 'carts'> => ({
  carts: Object.fromEntries(
    Object.entries(carts).map(([id, { name, quantities }]) => [id, { name, amounts: Object.fromEntries(Object.entries(quantities).map(([productId, loose]) => [productId, { ...NOTHING, loose }])) }]),
  ),
})

/** The buyer's carts, remembered on this device so signing up halfway does not lose them */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      carts: {},
      setAmount: ({ id, name }, productId, amount) =>
        set(({ carts }) => {
          const others = without(carts[id]?.amounts ?? {}, productId)
          const amounts = amount.packs + amount.loose > 0 ? { ...others, [productId]: amount } : others
          return { carts: Object.keys(amounts).length > 0 ? { ...carts, [id]: { name, amounts } } : without(carts, id) }
        }),
      clear: (shopId) => set(({ carts }) => ({ carts: without(carts, shopId) })),
    }),
    { name: 'shop_carts', version: 1, migrate: (saved) => upgrade(saved as OldCarts) as CartState },
  ),
)
