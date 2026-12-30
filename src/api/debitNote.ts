import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { UPLOAD_TIMEOUT_MS } from './deliveryOrder'
import { downloadPdf } from './downloadPdf'
import { toForm } from './purchaseOrder'
import type { Pack } from '../utils/pack'
import type { ChangeRequest, PromoUsage, TradePromo } from './tradePromo'

export const DEBIT_NOTES_QUERY_KEY = ['debit-notes']

/** open = the supplier agreed to the claim, but did not pay all of it yet */
export type DebitNoteStatus = 'proposed' | 'revising' | 'open' | 'paid' | 'cancelled'

/** checking = the supplier sent something that waits for an answer; open = it agreed and still has to pay */
export type DebitNoteStage = 'waiting' | 'checking' | 'open' | 'paid' | 'cancelled'

/** Why a supplier is billed; an agreement with it has the same type. bonus = free products, cost = paid first by the business */
export type ClaimType = 'promo' | 'bonus' | 'price' | 'cost'

/** What a claim is based on, agreed to by the supplier before */
type Basis = { id: string; agreement_no: string; approved_at: string; approved_by: string }

/** offset = taken off an unpaid purchase order of that supplier */
export type RepaymentMethod = 'transfer' | 'offset' | 'goods'

export type ClaimedPromo = Pick<TradePromo, 'id' | 'promo_no' | 'name' | 'form' | 'approved_at' | 'approved_by' | 'products' | 'free_product'>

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

/** One product that was billed too high. Prices per `unit`, also when it was bought per karton */
export type DebitNoteItem = {
  id: string
  purchase_order_item_id: string
  quantity: number
  billed_price: number
  agreed_price: number
  amount: number
  order_item: Pack & { id: string; name: string; unit: string }
  agreement: Basis | null
}

/** What a supplier has to pay back: its promo, a price that was too high, or costs it takes on */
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
  type: ClaimType
  /** What it is for, and the document it belongs to */
  subject: { name: string; ref: string }
  /** Only for a promo or bonus */
  promo: ClaimedPromo | null
  /** Only for a price or cost */
  purchase_order: { id: string; po_no: string; created_at: string } | null
  agreement: (Basis & { name: string; max_amount: number | null }) | null
  expense: { id: string; purchase_number: string; purchase_date: string; total_amount: string; note: string | null; attachment_url: string | null } | null
  items: DebitNoteItem[]
  description: string | null
  proof_url: string | null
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

export type DebitNoteQuery = { stage?: DebitNoteStage; type?: ClaimType; search?: string; company_id?: string; page: number; limit: number }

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

/** A purchase order that came in, with what each product should have cost. Prices per unit it was bought in */
export type PriceChoice = {
  id: string
  po_no: string
  supplier_name: string
  ordered_at: string
  /** Rupiah above what was agreed */
  difference: number
  items: (Pack & {
    item_id: string
    name: string
    unit: string
    /** In `unit`: what arrived, what went back, and what can be claimed */
    received: number
    refunded: number
    quantity: number
    billed_price: number
    agreed_price: number | null
    agreement_no: string | null
    difference: number
  })[]
}

/** note_id = a claim that is being changed, whose own goods count as not claimed */
export const priceChoicesOptions = (query: { company_id: string; search?: string; order_id?: string; note_id?: string }) =>
  queryOptions({
    queryKey: [...DEBIT_NOTES_QUERY_KEY, 'price-choices', query],
    queryFn: async () => (await api.get<{ data: PriceChoice[] }>('/debit-notes/price-choices', { params: query })).data.data,
  })

export type CostChoices = {
  /** rest = what the agreement still covers for that order, null = no limit */
  orders: { id: string; po_no: string; supplier_name: string; ordered_on: string; rest: number | null }[]
  /** Expenses that were not claimed yet */
  expenses: { id: string; purchase_number: string; purchase_date: string; name: string; total_amount: number; attachment_url: string | null }[]
}

export const costChoicesOptions = (query: { company_id: string; supplier_agreement_id?: string; note_id?: string }) =>
  queryOptions({
    queryKey: [...DEBIT_NOTES_QUERY_KEY, 'cost-choices', query],
    queryFn: async () => (await api.get<{ data: CostChoices }>('/debit-notes/cost-choices', { params: query })).data.data,
  })

/** The server counts the amount itself */
export type PromoClaim = { trade_promo_id?: string; usage_ids: string[] }
/** price = per unit it was bought in; left out = as agreed. Proof and description only without an agreement */
export type PriceClaim = { type: 'price'; purchase_order_id: string; items: { item_id: string; price?: number }[]; description?: string; proof?: File }
export type CostClaim = { type: 'cost'; purchase_order_id: string; expense_id: string; supplier_agreement_id?: string; description?: string; proof?: File }
export type Claim = PromoClaim | PriceClaim | CostClaim

const toClaimBody = (claim: Claim) => {
  if ('usage_ids' in claim) return claim
  return toForm({ ...claim, ...('items' in claim && { items: JSON.stringify(claim.items) }) } as Record<string, string | File | undefined>)
}

/** With an id it changes a claim the supplier did not agree to yet, and asks it again. Orders that are left out can be claimed later */
export const saveDebitNote = async ({ id, claim }: { id?: string; claim: Claim }) =>
  (await api.request<DetailResponse>({ method: id ? 'put' : 'post', url: id ? `/debit-notes/${id}` : '/debit-notes', data: toClaimBody(claim), timeout: UPLOAD_TIMEOUT_MS })).data.data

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
