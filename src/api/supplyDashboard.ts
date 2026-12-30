import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { scopeParams, type DashboardScope, type Figure } from './dashboard'

/** What someone has to do now, most urgent first; the server leaves out what the user has no menu for */
export type SupplyTaskKind =
  | 'late_receivable'
  | 'late_payable'
  | 'late_purchase'
  | 'stock_short'
  | 'due_payable'
  | 'check_transfer'
  | 'check_receipt'
  | 'new_order'
  | 'missing_proof'
  | 'check_debit_note'

export type SupplyTask = { kind: SupplyTaskKind; count: number; amount: number | null; detail: string }

/** Bills by due date; `none` = the goods are not all received yet, so there is no date */
export type CashWindow = { key: 'late' | 'week' | 'next_week' | 'later' | 'none'; incoming: number; outgoing: number }

type Bills = { total: number; late: number; due_soon: number }

export type SupplyDashboard = {
  tasks: SupplyTask[]
  payables: Bills
  purchases: { open: number; late: number; ordered: number; partial: number }
  debit_notes: { open: number }
  cash: CashWindow[]
  /** Null for a branch that does not sell in bulk */
  sales: {
    receivables: Bills
    running: { count: number; amount: number }
    stages: { waiting: number; confirmed: number; paid: number; delivering: number; unpaid: number }
    productions: number
    totals: { sales: Figure; profit: Figure; orders: number }
    top_customers: { name: string; orders: number; amount: number }[]
  } | null
}

export function useSupplyDashboard(scope: DashboardScope, isReady: boolean) {
  return useQuery({
    queryKey: ['dashboard', 'supply', scope],
    queryFn: async () => (await api.get<{ data: SupplyDashboard }>('/dashboard/supply', { params: scopeParams(scope) })).data.data,
    enabled: isReady,
  })
}
