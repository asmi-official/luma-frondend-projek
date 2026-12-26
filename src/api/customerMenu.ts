import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'

export type MenuProduct = {
  id: string
  name: string
  category: string
  description: string | null
  photo_url: string | null
  normal_price: number
  /** After the running promo; the same as normal_price without one */
  price: number
  is_available: boolean
}

export type CustomerMenu = {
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
