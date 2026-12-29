import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import type { BalanceDue, PaymentTerm } from './paymentTerms'

export const DEBTS_QUERY_KEY = ['debts']

/** receivables = customers who still have to pay; payables = suppliers who still have to be paid */
export type DebtSide = 'receivables' | 'payables'

export type Debt = {
  /** Of the Sales Order or Purchase Order */
  id: string
  doc_no: string
  /** The customer or supplier */
  party: string
  phone: string
  company_name: string
  payment_term: PaymentTerm
  balance_due: BalanceDue | null
  status: string
  remaining: number
  /** YYYY-MM-DD; null while not all goods were received */
  due_date: string | null
  /** A transfer proof waits to be checked */
  has_proof: boolean
  /** The last day a reminder went out on WhatsApp */
  last_reminded_on: string | null
  /** Days past the due date, negative while it is still ahead */
  days_past: number | null
}

export type DebtQuery = { side: DebtSide; company_id?: string; search?: string; page: number; limit: number }

type DebtResponse = { data: { summary: { total: number; overdue: number }; rows: Debt[]; pagination: { page: number; limit: number; total: number; total_pages: number } } }

export const debtsOptions = ({ side, ...params }: DebtQuery) =>
  queryOptions({
    queryKey: [...DEBTS_QUERY_KEY, side, params],
    queryFn: async () => {
      const { summary, rows, pagination } = (await api.get<DebtResponse>(`/debts/${side}`, { params })).data.data
      return { data: rows, meta: pagination, summary }
    },
  })

/** How much a customer may owe, known by the WhatsApp number */
export type CustomerCredit = {
  phone: string
  /** 0 = may not owe anything */
  credit_limit: number
  /** The usual days until the bill is due; null when never set */
  tempo_days: number | null
  used: number
  available: number
}

/** One person as customer of the business, for the list where the Owner gives a limit */
export type DebtCustomer = Pick<CustomerCredit, 'phone' | 'credit_limit' | 'tempo_days' | 'used'> & { name: string }

export type CustomerDebt = CustomerCredit & {
  name: string
  bills: Debt[]
  history: { paid_orders: number; paid_total: number; late_orders: number; written_off: number }
}

export const customerCreditOptions = (phone: string) =>
  queryOptions({
    queryKey: [...DEBTS_QUERY_KEY, 'credit', phone],
    queryFn: async () => (await api.get<{ data: CustomerCredit }>(`/debts/customers/${encodeURIComponent(phone)}/credit`)).data.data,
  })

export const customerDebtOptions = (phone: string) =>
  queryOptions({
    queryKey: [...DEBTS_QUERY_KEY, 'customer', phone],
    queryFn: async () => (await api.get<{ data: CustomerDebt }>(`/debts/customers/${encodeURIComponent(phone)}`)).data.data,
  })

export const debtCustomersOptions = (query: { search?: string; page: number; limit: number }) =>
  queryOptions({
    queryKey: [...DEBTS_QUERY_KEY, 'customers', query],
    queryFn: async () => (await api.get<{ data: DebtCustomer[]; meta: { total: number } }>('/debts/customers', { params: query })).data,
  })

export type CustomerCreditPayload = { phone: string; customer_name: string; credit_limit: number; tempo_days: number }

/** Owner only */
export const saveCustomerCredit = async ({ phone, ...payload }: CustomerCreditPayload) =>
  (await api.put<{ data: CustomerDebt }>(`/debts/customers/${encodeURIComponent(phone)}/credit`, payload)).data.data
