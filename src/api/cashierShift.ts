import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'

export const CASHIER_SHIFTS_QUERY_KEY = ['cashier-shifts']

/** One cashier's time at the drawer of one branch, from "Buka Kasir" to "Tutup Kasir" */
export type CashierShift = {
  id: string
  company_id: string
  /** DECIMAL columns are strings */
  opening_cash: string
  /** Counted by hand; null while it is open */
  closing_cash: string | null
  note: string | null
  opened_at: string
  closed_at: string | null
  cashier: { id: string; full_name: string } | null
  closer: { id: string; full_name: string } | null
  company: { id: string; company_name: string } | null
}

export type CashierShiftReport = CashierShift & {
  cash_sales: number
  /** Cash given back for cancelled sales */
  cash_refunds: number
  /** Through Midtrans, never in the drawer */
  non_cash_sales: number
  transaction_count: number
  expected_cash: number
  /** Counted minus expected: negative = money is missing; null while it is open */
  difference: number | null
}

type Response<T> = { data: T }

/** The user's own open shift, or null. It leaves out the expected cash, so the cashier really counts the drawer. */
export const currentShiftOptions = (companyId: string) =>
  queryOptions({
    queryKey: [...CASHIER_SHIFTS_QUERY_KEY, 'current', companyId],
    queryFn: async () => (await api.get<Response<CashierShift | null>>('/cashier-shifts/current', { params: { company_id: companyId } })).data.data,
  })

type ShiftListQuery = { company_id?: string; page: number; limit: number }
type ShiftListResponse = {
  data: CashierShiftReport[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export const cashierShiftsOptions = (query: ShiftListQuery) =>
  queryOptions({
    queryKey: [...CASHIER_SHIFTS_QUERY_KEY, 'list', query],
    queryFn: async () => (await api.get<ShiftListResponse>('/cashier-shifts', { params: query })).data,
  })

export const cashierShiftDetailOptions = (id: string) =>
  queryOptions({
    queryKey: [...CASHIER_SHIFTS_QUERY_KEY, 'detail', id],
    queryFn: async () => (await api.get<Response<CashierShiftReport>>(`/cashier-shifts/${id}`)).data.data,
  })

/** Also after a failure: the shift may have been opened or closed on another device */
function useRefreshShifts() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: CASHIER_SHIFTS_QUERY_KEY })
}

export function useOpenShift() {
  return useMutation({
    mutationFn: async (payload: { company_id: string; opening_cash: number }) =>
      (await api.post<Response<CashierShift>>('/cashier-shifts', payload)).data.data,
    onSettled: useRefreshShifts(),
  })
}

export function useCloseShift() {
  return useMutation({
    mutationFn: async ({ id, ...payload }: { id: string; closing_cash: number; note: string | null }) =>
      (await api.post<Response<CashierShiftReport>>(`/cashier-shifts/${id}/close`, payload)).data.data,
    onSettled: useRefreshShifts(),
  })
}
