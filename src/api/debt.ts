import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import type { ClaimType } from './debitNote'
import type { BalanceDue, PaymentTerm } from './paymentTerms'
import type { PurchaseOrder } from './purchaseOrder'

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
  /** Taken off by credit notes the customer agreed to; 0 for suppliers */
  credited: number
  credit_note_nos: string | null
  /** The last day a reminder went out on WhatsApp */
  last_reminded_on: string | null
  /** Days past the due date, negative while it is still ahead */
  days_past: number | null
  /** Payables only: debit notes that can still lower it. checking = the supplier chose this bill and it waits to be checked */
  debit_note?: { state: OpenNoteState; count: number; amount: number } | null
}

export type OpenNoteState = 'checking' | 'unanswered'

/** What was taken off a bill. `name` = what the debit note is for */
export type Deduction = { kind: 'return' | 'debit_note'; id: string; no: string; name: string | null; amount: number }

export type OpenNote = {
  id: string
  note_no: string
  type: ClaimType
  name: string
  state: OpenNoteState
  amount: number
  /** What waits to be checked */
  payment_id: string | null
  proof_url: string | null
  sent_by: string | null
}

/** One bill of a supplier, with why it is what it is */
export type Payable = { order: PurchaseOrder; deductions: Deduction[]; debit_notes: OpenNote[] }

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

export const payableOptions = (orderId: string) =>
  queryOptions({
    queryKey: [...DEBTS_QUERY_KEY, 'payable', orderId],
    queryFn: async () => (await api.get<{ data: Payable }>(`/debts/payables/${orderId}`)).data.data,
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
