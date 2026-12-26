import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import type { VaBank } from '../pages/kasir/types'
import type { TransactionStatus } from '../pages/riwayat-transaksi/types'
import type { CustomerPaymentMethod } from './customerMenu'

/** The order waits for Midtrans, up to 10 seconds */
const ORDER_TIMEOUT_MS = 25_000
const POLL_INTERVAL_MS = 4_000

/** E-wallets Midtrans can bill */
export type Ewallet = 'gopay' | 'shopeepay' | 'ovo'

export type CustomerOrderPayload = {
  company_id: string
  customer_name: string
  customer_phone: string
  payment_method: CustomerPaymentMethod
  bank?: VaBank
  ewallet?: Ewallet
  /** OVO only: the number registered there */
  phone?: string
  items: { product_id: string; quantity: number }[]
  /** What the customer sees; the API refuses the order when its own total differs */
  total: number
}

export type CustomerOrder = {
  id: string
  invoice_no: string
  status: TransactionStatus
  /** Paid through Midtrans Sandbox, no real money */
  is_test: boolean
  created_at: string
  paid_at: string | null
  /** The phone number is partly hidden, because the link can be passed on */
  customer: { name: string; phone: string }
  branch: { id: string; name: string; address: string | null; phone: string | null }
  items: { name: string; quantity: number; price: number }[]
  subtotal: number
  discount: number
  tax_rate: number
  tax: number
  total: number
  payment: {
    method: string | null
    issuer: string | null
    bank: VaBank | null
    va_number: string | null
    /** Mandiri only */
    biller_code: string | null
    qr_url: string | null
    /** Opens the e-wallet app */
    pay_url: string | null
    expires_at: string | null
  }
}

type Response = { data: CustomerOrder }
const orderKey = (id: string) => ['customer-order', id]

export const isOrderMissing = (error: unknown) => isAxiosError(error) && error.response?.status === 404

export function useCreateCustomerOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CustomerOrderPayload) =>
      (await api.post<Response>('/customer-orders', payload, { timeout: ORDER_TIMEOUT_MS })).data.data,
    onSuccess: (order) => queryClient.setQueryData(orderKey(order.id), order),
  })
}

/** One order, checked again until it is paid or closed */
export function useCustomerOrder(id: string) {
  return useQuery({
    queryKey: orderKey(id),
    queryFn: async () => (await api.get<Response>(`/customer-orders/${id}`)).data.data,
    retry: (failures, error) => !isOrderMissing(error) && failures < 2,
    refetchInterval: ({ state }) => (state.data?.status === 'pending' ? POLL_INTERVAL_MS : false),
  })
}
