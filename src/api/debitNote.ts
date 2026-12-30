import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { UPLOAD_TIMEOUT_MS } from './deliveryOrder'
import { downloadPdf } from './downloadPdf'
import { toForm } from './purchaseOrder'
import type { ChangeRequest, PromoUsage, TradePromo } from './tradePromo'

export const DEBIT_NOTES_QUERY_KEY = ['debit-notes']

/** open = the supplier agreed to the claim, but did not pay all of it yet */
export type DebitNoteStatus = 'proposed' | 'revising' | 'open' | 'paid' | 'cancelled'

/** checking = the supplier sent something that waits for an answer; a part of running */
export type DebitNoteStage = 'running' | 'checking' | 'history'

/** offset = taken off an unpaid purchase order of that supplier */
export type RepaymentMethod = 'transfer' | 'offset' | 'goods'

/** One time the supplier paid, which counts only once the business accepted it */
export type Repayment = {
  id: string
  method: RepaymentMethod
  status: 'waiting' | 'accepted' | 'rejected'
  /** As the supplier says */
  amount: number
  quantity: number | null
  /** YYYY-MM-DD */
  sent_on: string
  sent_by: string
  proof_url: string | null
  purchase_order: { id: string; po_no: string } | null
  /** What really came in */
  accepted_amount: number | null
  accepted_quantity: number | null
  photo_url: string | null
  reject_reason: string | null
  decided_at: string | null
  decided_by: string | null
  created_at: string
}

/** A claim of what a supplier promised to pay for its promo */
export type DebitNote = {
  id: string
  note_no: string
  status: DebitNoteStatus
  supplier_id: string
  supplier_name: string
  supplier_contact: string
  amount: number
  /** Free units; null for a claim of money */
  quantity: number | null
  unit_value: number | null
  issued_by: string
  history: (ChangeRequest & { type: 'proposed' | 'change_requested' })[]
  approved_at: string | null
  approved_by: string | null
  /** YYYY-MM-DD, set once the supplier agreed */
  pay_by: string | null
  paid_at: string | null
  paid_by: string | null
  cancelled_at: string | null
  cancelled_by: string | null
  cancel_reason: string | null
  document_sent_at: string | null
  company_id: string
  company: { id: string; company_name: string } | null
  created_at: string
  promo: Pick<TradePromo, 'id' | 'promo_no' | 'name' | 'form' | 'approved_at' | 'approved_by' | 'products' | 'free_product'>
  change_request: ChangeRequest | null
  paid_amount: number
  remaining: number
  remaining_quantity: number | null
  waiting_payment_id: string | null
  /** The oldest first */
  payments: Repayment[]
}

export type DebitNoteDetail = DebitNote & {
  usages: PromoUsage[]
  /** Numbers of orders whose goods came back after they were claimed */
  returned_orders: string[]
}

type Paged<T> = { data: T[]; meta: { page: number; limit: number; total: number; total_pages: number } }
type DetailResponse = { data: DebitNoteDetail }

export type DebitNoteQuery = { stage: DebitNoteStage; search?: string; company_id?: string; page: number; limit: number }

export const debitNotesOptions = (query: DebitNoteQuery) =>
  queryOptions({
    queryKey: [...DEBIT_NOTES_QUERY_KEY, query],
    queryFn: async () => (await api.get<Paged<DebitNote>>('/debit-notes', { params: query })).data,
  })

export const debitNoteDetailOptions = (id: string) =>
  queryOptions({
    queryKey: [...DEBIT_NOTES_QUERY_KEY, 'detail', id],
    queryFn: async () => (await api.get<DetailResponse>(`/debit-notes/${id}`)).data.data,
  })

/** The server counts the amount itself, from what the customers received and kept */
export const createDebitNote = async (payload: { trade_promo_id: string; usage_ids: string[] }) => (await api.post<DetailResponse>('/debit-notes', payload)).data.data

/** Orders that are left out can be claimed again later. The supplier is asked again */
export const reviseDebitNote = async ({ id, usage_ids }: { id: string; usage_ids: string[] }) => (await api.put<DetailResponse>(`/debit-notes/${id}`, { usage_ids })).data.data

export const cancelDebitNote = async ({ id, reason }: { id: string; reason: string }) => (await api.post<DetailResponse>(`/debit-notes/${id}/cancel`, { reason })).data.data

export const resendDebitNote = async (id: string) => (await api.post<DetailResponse>(`/debit-notes/${id}/send`)).data.data

type RepaymentRef = { id: string; paymentId: string }

/** `amount` is for a transfer; `quantity` and `photo` are for goods. Only now the debt, the money or the stock changes */
export const acceptRepayment = async ({ id, paymentId, amount, quantity, photo }: RepaymentRef & { amount?: number; quantity?: number; photo?: File }) =>
  (await api.post<DetailResponse>(`/debit-notes/${id}/payments/${paymentId}/accept`, toForm({ amount: amount?.toString(), quantity: quantity?.toString(), photo }), { timeout: UPLOAD_TIMEOUT_MS })).data.data

/** The supplier hears why, and sends it again through the same link */
export const rejectRepayment = async ({ id, paymentId, reason }: RepaymentRef & { reason: string }) =>
  (await api.post<DetailResponse>(`/debit-notes/${id}/payments/${paymentId}/reject`, { reason })).data.data

type NoteFile = Pick<DebitNote, 'id' | 'note_no'>
export const downloadDebitNote = ({ id, note_no }: NoteFile) => downloadPdf(`/debit-notes/${id}/pdf`, `Debit-Note-${note_no}`)
export const downloadUsageProof = ({ id }: Pick<DebitNote, 'id'>, usage: { id: string; so_no: string }) => downloadPdf(`/debit-notes/${id}/proofs/${usage.id}`, `Bukti-${usage.so_no}`)
