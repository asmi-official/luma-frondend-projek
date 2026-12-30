import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { getAccessToken } from '../lib/authToken'
import { api } from '../lib/axios'

export type ShopBranch = {
  id: string
  name: string
  address: string | null
  /** The branch also has a retail menu at /menu/<id> */
  sells_direct: boolean
}

/** A promo for orders in bulk. It counts per order, so the price of one unit stays the normal one */
export type ShopPromo = {
  name: string
  /** For the photo: "Diskon 5%", "Hemat Rp 1.000/botol" or "Beli 100 gratis 5" */
  label: string
  /** In full: "Setiap beli 100 botol gratis 5 botol Parfum Rose" */
  benefit: string
  min_quantity: number
  /** YYYY-MM-DD */
  ends_on: string
  /** First come, first served: "Tinggal 20 botol gratis"; null = no limit */
  left: string | null
  /** "5 botol gratis"; null = no maximum */
  max_per_customer: string | null
}

/** What a promo does to the products ordered from one branch */
export type CartPromo = {
  company_id: string
  name: string
  benefit: string
  /** Rupiah taken off */
  discount: number
  free: { name: string; quantity: number; unit: string } | null
  /** Still to add before the promo counts; 0 = it counts */
  missing: number
  unit: string
  /** The limit of the promo is nearly used up, so this is less than it promises */
  is_limited: boolean
  /** It is the buyer's own maximum that makes it less */
  is_own_limit: boolean
  /** The buyer already took the maximum */
  is_used_up: boolean
  /** Another promo fits too, but one order uses one */
  has_others: boolean
}

export type ShopProduct = {
  id: string
  company_id: string
  name: string
  category: string
  description: string | null
  photo_url: string | null
  unit: string
  /** Bulk price of one unit; null = only sold per big unit */
  price: number | null
  /** Sold per karton too, for its own price; null = only per unit */
  pack: { unit: string; size: number; price: number } | null
  /** Counted in `unit` */
  min_order: number
  lead_time_days: number | null
  promo: ShopPromo | null
}

/** One product of an order. The API refuses it when a karton no longer holds what the buyer saw */
export type OrderItemPayload = { product_id: string; quantity?: number; packs?: number; pack_size?: number }

/** One business's bulk catalogue: the products of all its branches that supply other businesses */
export type Shop = { id: string; name: string; branches: ShopBranch[]; products: ShopProduct[] }

export const isShopMissing = (error: unknown) => isAxiosError(error) && error.response?.status === 404

/** Open to anyone with the shop's link */
export function useShop(shopId: string | null) {
  return useQuery({
    queryKey: ['shop', shopId],
    queryFn: async () => (await api.get<{ data: Shop }>(`/shops/${shopId}`)).data.data,
    enabled: shopId !== null,
    retry: (failures, error) => !isShopMissing(error) && failures < 2,
  })
}

/** Counted by the API, the way it does when the order is sent */
export function useCartPromos(shopId: string, items: OrderItemPayload[], enabled: boolean) {
  // A buyer who is logged in is counted up to their own maximum
  const isLoggedIn = Boolean(getAccessToken())
  return useQuery({
    queryKey: ['shop', shopId, 'promos', items, isLoggedIn],
    queryFn: async () => (await api.post<{ data: CartPromo[] }>(`/shops/${shopId}/promos`, { items })).data.data,
    enabled,
    placeholderData: keepPreviousData,
  })
}
