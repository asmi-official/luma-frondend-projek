import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'

export type ShopBranch = {
  id: string
  name: string
  address: string | null
  /** The branch also has a retail menu at /menu/<id> */
  sells_direct: boolean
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
