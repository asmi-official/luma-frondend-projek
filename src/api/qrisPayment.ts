import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'

/** pending = not paid yet, closed = expired, cancelled or refused by Midtrans */
export type QrisStatus = 'pending' | 'paid' | 'closed'

export type QrisPayment = {
  /** Also the transaction number on the receipt */
  order_id: string
  amount: number
  /** QR image made by Midtrans */
  qr_url: string
  expires_at: string
}

type Response<T> = { status: string; message: string; data: T }

/** The backend waits for Midtrans, up to 10 seconds per step */
const TIMEOUT_MS = 25_000

/** Midtrans asks not to check a payment more often than every 10 seconds */
const POLL_INTERVAL_MS = 10_000

export async function createQrisPayment(amount: number) {
  const { data } = await api.post<Response<QrisPayment>>('/qris-payments', { amount }, { timeout: TIMEOUT_MS })
  return data.data
}

/** Closes an unpaid QR and gives its last status: still "paid" when the customer was just in time */
export async function cancelQrisPayment(orderId: string) {
  const { data } = await api.post<Response<{ status: QrisStatus }>>(`/qris-payments/${orderId}/cancel`, undefined, { timeout: TIMEOUT_MS })
  return data.data.status
}

export const qrisStatusOptions = (orderId: string) =>
  queryOptions({
    queryKey: ['qris-payments', orderId],
    queryFn: async () => {
      const { data } = await api.get<Response<{ status: QrisStatus }>>(`/qris-payments/${orderId}`, { timeout: TIMEOUT_MS })
      return data.data.status
    },
    refetchInterval: ({ state }) => (state.data && state.data !== 'pending' ? false : POLL_INTERVAL_MS),
    // The cashier may switch to another app while the customer pays
    refetchIntervalInBackground: true,
  })
