import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import type { PromoDiscountType } from '../pages/data-master/event-promo/types'

/** The running promo that makes a product cheaper */
export type MenuPromo = {
  name: string
  discount_type: PromoDiscountType
  discount_value: number
  /** YYYY-MM-DD */
  end_date: string
  /** "HH:mm:ss"; null = all day */
  start_time: string | null
  end_time: string | null
}

export type MenuProduct = {
  id: string
  name: string
  category: string
  description: string | null
  photo_url: string | null
  normal_price: number
  /** After the running promo; the same as normal_price without one */
  price: number
  promo: MenuPromo | null
  is_available: boolean
}

/** The ways a customer can pay from the phone; cash is paid at the cashier */
export type CustomerPaymentMethod = 'QRIS' | 'VA' | 'E-WALLET'

export type CustomerMenu = {
  /** Empty = ordering from the phone is off, the menu is only to look at */
  payment_methods: CustomerPaymentMethod[]
  /** The business's bulk shop, when this branch takes bulk orders */
  shop_id: string | null
  /** False for a branch that only supplies other businesses: it has a shop and no menu */
  sells_direct: boolean
  branch: {
    name: string
    address: string | null
    /** "HH:mm:ss" */
    open_time: string | null
    close_time: string | null
    /** Percent added at the cashier, not part of the prices */
    tax_rate: number
  }
  /** Sorted by category, then name */
  products: MenuProduct[]
}

/** The address does not belong to any branch, so trying again does not help */
export const isMenuMissing = (error: unknown) => isAxiosError(error) && error.response?.status === 404

/** One branch's menu, open to anyone with its link */
export function useCustomerMenu(branchId: string) {
  return useQuery({
    queryKey: ['customer-menu', branchId],
    queryFn: async () => (await api.get<{ data: CustomerMenu }>(`/customer-menus/${branchId}`)).data.data,
    retry: (failures, error) => !isMenuMissing(error) && failures < 2,
  })
}
