import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import type { CopyResult } from './copyJob'

export const NOTIFICATIONS_QUERY_KEY = ['notifications']
const PAGE_SIZE = 20
const POLL_INTERVAL_MS = 30_000

export type NotificationType =
  | 'PAYMENT_SUCCESS'
  | 'PAYMENT_STOCK_SHORT'
  | 'TRANSACTION_REFUNDED'
  | 'SHIFT_DIFFERENCE'
  | 'STOCK_LOW'
  | 'STOCK_EMPTY'
  | 'PRODUCT_COPY_RUNNING'
  | 'PRODUCT_COPY_DONE'
  | 'PRODUCT_COPY_SKIPPED'
  | 'PRODUCT_COPY_FAILED'
  | 'CATEGORY_COPY_RUNNING'
  | 'CATEGORY_COPY_DONE'
  | 'CATEGORY_COPY_FAILED'
  | 'PROMO_ENDING'
  | 'CONTENT_PUBLISHED'
  | 'CONTENT_FAILED'
  | 'FEEDBACK_STATUS'
  | 'SALES_ORDER_NEW'
  | 'SALES_ORDER_PAID'
  | 'SALES_ORDER_TRANSFER'
  | 'SALES_ORDER_DEPOSIT'
  | 'SALES_ORDER_APPROVED'
  | 'SALES_ORDER_CHANGE'
  | 'PAYABLE_DUE'
  | 'DELIVERY_RECEIPT'
  | 'RETURN_APPROVED'
  | 'RETURN_CHANGE_REQUESTED'
  | 'PURCHASE_ORDER_APPROVED'
  | 'PURCHASE_ORDER_CHANGE'
  | 'PURCHASE_PAYMENT_RECEIVED'
  | 'PURCHASE_PAYMENT_DENIED'
  | 'SALES_ORDER_DOUBLE_PAID'
  | 'TRADE_PROMO_WAITING'
  | 'TRADE_PROMO_APPROVED'
  | 'TRADE_PROMO_CHANGE'
  | 'TRADE_PROMO_STOPPED'
  | 'TRADE_PROMO_CLAIM_DUE'
  | 'SUPPLIER_AGREEMENT_APPROVED'
  | 'SUPPLIER_AGREEMENT_CHANGE'
  | 'DEBIT_NOTE_APPROVED'
  | 'DEBIT_NOTE_CHANGE'
  | 'DEBIT_NOTE_PAYMENT'
  | 'CREDIT_NOTE_REVIEW'
  | 'CREDIT_NOTE_APPROVED'
  | 'CREDIT_NOTE_CHANGE'

export type AppNotification = {
  id: string
  type: NotificationType
  title: string
  message: string
  /** Name of the menu to open, see routeByLabel */
  menu: string
  /** What it is about; which table depends on the type, see getNotificationPath */
  reference_id: string | null
  company_id: string | null
  company: { id: string; company_name: string } | null
  is_read: boolean
  /** Copies to other branches: the result per branch once finished. FEEDBACK_STATUS: the report it is about. RETURN_*: its tab */
  details: { results?: CopyResult[]; feedback_id?: string; return_type?: 'sales' | 'purchase' } | null
  created_at: string
}

type NotificationsResponse = {
  data: AppNotification[]
  count_unread: number
  meta: { page: number; total_pages: number }
}

/** Newest first. The backend already leaves out menus and branches the user may not open. */
export function useNotifications() {
  return useInfiniteQuery({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    queryFn: async ({ pageParam }) =>
      (await api.get<NotificationsResponse>('/notifications', { params: { page: pageParam, limit: PAGE_SIZE } })).data,
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page < meta.total_pages ? meta.page + 1 : undefined),
    refetchInterval: POLL_INTERVAL_MS,
    // A new notification moves the last row of a page to the next one; it is shown once
    select: ({ pages }) => ({
      notifications: [...new Map(pages.flatMap((page) => page.data).map((row) => [row.id, row])).values()],
      unread: pages[0].count_unread,
    }),
  })
}

/** Without ids: every notification */
export function useReadNotifications() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ids?: string[]) => api.post('/notifications/read', { ids }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY }),
  })
}
