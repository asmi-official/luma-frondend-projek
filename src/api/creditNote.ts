import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import { UPLOAD_TIMEOUT_MS } from './deliveryOrder'
import { downloadPdf } from './downloadPdf'
import { toForm } from './purchaseOrder'
import { SALES_ORDERS_QUERY_KEY } from './salesOrder'
import type { ChangeRequest } from './tradePromo'

export const CREDIT_NOTES_QUERY_KEY = ['credit-notes']

/**
 * review = made by an employee, waiting for the Owner; proposed/revising = waiting for the customer;
 * transfer/balance = agreed, the rest waits to be sent or is kept as balance; done = nothing left to do
 */
export type CreditNoteStatus = 'review' | 'proposed' | 'revising' | 'transfer' | 'balance' | 'done' | 'cancelled'
export type CreditNoteStage = 'waiting' | 'balance' | 'transfer' | 'done' | 'cancelled'

/** price = billed too high, discount = promised later, cost = paid first by the customer */
export type CreditType = 'price' | 'discount' | 'cost'

/** What happens with what cannot be taken off the bill */
export type ExcessUse = 'balance' | 'transfer'

export type CreditItem = { sales_order_item_id: string; name: string; unit: string; quantity: number; billed_price: number; correct_price: number; amount: number }

export type CreditNote = {
  id: string
  note_no: string
  status: CreditNoteStatus
  type: CreditType
  sales_order_id: string
  sales_order: { id: string; so_no: string; status: string; created_at: string; total: string; paid_at: string | null }
  customer_name: string
  contact_name: string
  customer_phone: string
  items: CreditItem[]
  amount: number
  excess_use: ExcessUse | null
  /** Set once the customer agreed */
  bill_amount: number
  balance_amount: number
  transfer_amount: number
  description: string
  refund_account: string | null
  transfer_proof_url: string | null
  transferred_at: string | null
  transferred_by: string | null
  issued_by: string
  history: (ChangeRequest & { type: 'proposed' | 'change_requested' })[]
  allowed_at: string | null
  allowed_by: string | null
  approved_at: string | null
  approved_by: string | null
  cancelled_at: string | null
  cancelled_by: string | null
  cancel_reason: string | null
  document_sent_at: string | null
  company_id: string
  company?: { company_name: string }
  created_at: string
  version: number
  change_request: ChangeRequest | null
  /** Of the balance, what later orders used and what is left */
  used_balance: number
  rest_balance: number
  uses: { id: string; amount: number; sales_order: { id: string; so_no: string; status: string } | null; created_at: string }[]
}

type Paged<T> = { data: T[]; meta: { page: number; limit: number; total: number; total_pages: number } }
type DetailResponse = { data: CreditNote }

export type CreditNoteQuery = { stage?: CreditNoteStage; type?: CreditType; search?: string; company_id?: string; page: number; limit: number }

export const creditNotesOptions = (query: CreditNoteQuery) =>
  queryOptions({
    queryKey: [...CREDIT_NOTES_QUERY_KEY, query],
    queryFn: async () => (await api.get<Paged<CreditNote>>('/credit-notes', { params: query })).data,
  })

export const creditNoteDetailOptions = (id: string) =>
  queryOptions({
    queryKey: [...CREDIT_NOTES_QUERY_KEY, 'detail', id],
    queryFn: async () => (await api.get<DetailResponse>(`/credit-notes/${id}`)).data.data,
  })

/** A Sales Order whose invoice the customer agreed to. room = what credit notes can still take off its value */
export type CreditChoice = {
  id: string
  so_no: string
  buyer_name: string
  contact_name: string
  contact_phone: string
  created_at: string
  paid_at: string | null
  total: number
  remaining: number
  room: number
  items: { item_id: string; name: string; unit: string; quantity: number; price: number }[]
}

export const creditChoicesOptions = (query: { company_id: string; search?: string; page: number; limit: number }) =>
  queryOptions({
    queryKey: [...CREDIT_NOTES_QUERY_KEY, 'order-choices', query],
    queryFn: async () => (await api.get<Paged<CreditChoice>>('/credit-notes/order-choices', { params: query })).data,
  })

/** What the customer of a new order still has from earlier credit notes */
export type CustomerBalance = { id: string; note_no: string; type: CreditType; description: string; rest: number }

export const customerBalancesOptions = (query: { company_id: string; customer_phone: string }) =>
  queryOptions({
    queryKey: [...SALES_ORDERS_QUERY_KEY, 'credit-balances', query],
    queryFn: async () => (await api.get<{ data: CustomerBalance[] }>('/credit-notes/balances', { params: query })).data.data,
  })

/** price = the right price per unit of the order */
export type CreditInput = {
  type: CreditType
  sales_order_id: string
  items?: { item_id: string; price: number }[]
  amount?: number
  description: string
  excess_use?: ExcessUse
}

function useCreditStep<T>(send: (payload: T) => Promise<CreditNote>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess: (note) => {
      queryClient.setQueryData(creditNoteDetailOptions(note.id).queryKey, note)
      void queryClient.invalidateQueries({ queryKey: CREDIT_NOTES_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: SALES_ORDERS_QUERY_KEY })
    },
  })
}

/** With an id it changes one the customer did not agree to yet, and asks again */
export const useSaveCreditNote = () =>
  useCreditStep(async ({ id, ...input }: CreditInput & { id?: string }) => (await api.request<DetailResponse>({ method: id ? 'put' : 'post', url: id ? `/credit-notes/${id}` : '/credit-notes', data: input })).data.data)

export const useAllowCreditNote = () => useCreditStep(async (id: string) => (await api.post<DetailResponse>(`/credit-notes/${id}/allow`)).data.data)

export const useCancelCreditNote = () => useCreditStep(async ({ id, reason }: { id: string; reason: string }) => (await api.post<DetailResponse>(`/credit-notes/${id}/cancel`, { reason })).data.data)

export const useResendCreditNote = () => useCreditStep(async (id: string) => (await api.post<DetailResponse>(`/credit-notes/${id}/send`)).data.data)

/** Luma sends no money; this keeps the proof that it went to the account the customer filled in */
export const useRecordCreditTransfer = () =>
  useCreditStep(async ({ id, proof }: { id: string; proof: File }) => (await api.post<DetailResponse>(`/credit-notes/${id}/transfer`, toForm({ proof }), { timeout: UPLOAD_TIMEOUT_MS })).data.data)

export const downloadCreditNote = ({ id, note_no }: Pick<CreditNote, 'id' | 'note_no'>) => downloadPdf(`/credit-notes/${id}/pdf`, `Credit-Note-${note_no}`)

/** What the customer sees from the WhatsApp link: no owner, employees' emails or other customers */
export type PublicCredit = Pick<CreditNote, 'id' | 'note_no' | 'status' | 'type' | 'amount' | 'items' | 'description' | 'bill_amount' | 'balance_amount' | 'transfer_amount' | 'refund_account' | 'rest_balance' | 'transferred_at' | 'transfer_proof_url' | 'approved_at' | 'approved_by' | 'cancelled_at' | 'cancel_reason' | 'created_at' | 'version'> & {
  type_label: string
  seller: { name: string; issued_by: string }
  customer: { name: string; contact: string }
  sales_order: { so_no: string; created_at: string }
  /** before = null once agreed */
  bill: { before: number | null; after: number }
  needs_account: boolean
  change_request: string | null
}

const publicKey = (id: string) => ['customer-credit-note', id]

export const isPublicCreditMissing = (error: unknown) => isAxiosError(error) && error.response?.status === 404

export const usePublicCredit = (id: string) =>
  useQuery({
    queryKey: publicKey(id),
    queryFn: async () => (await api.get<{ data: PublicCredit }>(`/customer-credit-notes/${id}`)).data.data,
    retry: (failures, error) => !isPublicCreditMissing(error) && failures < 2,
  })

function usePublicStep<T>(id: string, path: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: T) => (await api.post<{ data: PublicCredit }>(`/customer-credit-notes/${id}/${path}`, payload)).data.data,
    onSuccess: (note) => queryClient.setQueryData(publicKey(id), note),
    // It may have been changed or cancelled in the meantime
    onError: () => queryClient.invalidateQueries({ queryKey: publicKey(id) }),
  })
}

export const useApproveCredit = ({ id, version }: Pick<PublicCredit, 'id' | 'version'>) => {
  const step = usePublicStep<{ name: string; account?: string; version: number }>(id, 'approve')
  return { ...step, mutate: (input: { name: string; account?: string }) => step.mutate({ ...input, version }) }
}

export const useRequestCreditChange = ({ id, version }: Pick<PublicCredit, 'id' | 'version'>) => {
  const step = usePublicStep<{ name: string; note: string; version: number }>(id, 'change-request')
  return { ...step, mutate: (input: { name: string; note: string }) => step.mutate({ ...input, version }) }
}

export const downloadPublicCredit = ({ id, note_no }: Pick<PublicCredit, 'id' | 'note_no'>) => downloadPdf(`/customer-credit-notes/${id}/pdf`, `Credit-Note-${note_no}`)
