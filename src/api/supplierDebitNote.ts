import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import type { DebitNoteStatus, Repayment, RepaymentMethod } from './debitNote'
import { UPLOAD_TIMEOUT_MS } from './deliveryOrder'
import { downloadPdf } from './downloadPdf'
import { toForm } from './purchaseOrder'

/** How the supplier can pay now. Null while nothing is asked of it */
export type RepaymentOptions = {
  bank: { name: string; account_no: string; account_name: string } | null
  /** Unpaid purchase orders the claim can be taken off, the oldest first */
  orders: { id: string; po_no: string; remaining: number }[]
  /** Free products can also be replaced by the same products */
  goods: boolean
}

/** A claim as the supplier sees it, without a login: never the selling price, or the contact details of a customer */
export type SupplierDebitNote = {
  id: string
  version: number
  note_no: string
  status: DebitNoteStatus
  amount: number
  quantity: number | null
  unit_value: number | null
  unit: string
  bought_unit: string
  goods_name: string | null
  created_at: string
  seller: { name: string; issued_by: string }
  supplier: { name: string; contact: string }
  promo: { id: string; promo_no: string; name: string; approved_at: string; approved_by: string }
  change_request: string | null
  approved_at: string | null
  approved_by: string | null
  pay_by: string | null
  paid_at: string | null
  cancelled_at: string | null
  cancel_reason: string | null
  paid_amount: number
  remaining: number
  remaining_quantity: number | null
  options: RepaymentOptions | null
  payments: (Pick<Repayment, 'id' | 'method' | 'status' | 'amount' | 'quantity' | 'accepted_amount' | 'accepted_quantity' | 'sent_on' | 'sent_by' | 'proof_url' | 'reject_reason' | 'decided_at'> & { po_no: string | null })[]
  usages: { id: string; so_no: string; customer: string; used_at: string; received_at: string | null; bought_quantity: number; amount: number; quantity: number }[]
}

type Response = { data: SupplierDebitNote }
const noteKey = (id: string) => ['supplier-debit-note', id]

export const isSupplierDebitNoteMissing = (error: unknown) => isAxiosError(error) && error.response?.status === 404

export function useSupplierDebitNote(id: string) {
  return useQuery({
    queryKey: noteKey(id),
    queryFn: async () => (await api.get<Response>(`/supplier-debit-notes/${id}`)).data.data,
    retry: (failures, error) => !isSupplierDebitNoteMissing(error) && failures < 2,
  })
}

/** The answer of a step is the claim as it is after it */
function useNoteStep<T>(id: string, send: (payload: T) => Promise<SupplierDebitNote>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess: (note) => queryClient.setQueryData(noteKey(id), note),
    // The claim may have been changed or withdrawn in the meantime
    onError: () => queryClient.invalidateQueries({ queryKey: noteKey(id) }),
  })
}

export type NoteAnswer = { step: 'approve' | 'change-request'; name: string; note?: string; version: number }

export const useAnswerDebitNote = (id: string) =>
  useNoteStep(id, async ({ step, ...answer }: NoteAnswer) => (await api.post<Response>(`/supplier-debit-notes/${id}/${step}`, answer)).data.data)

export type RepaymentPayload = { name: string; method: RepaymentMethod; sent_on: string; amount?: number; quantity?: number; purchase_order_id?: string; proof?: File }

export const useSendRepayment = (id: string) =>
  useNoteStep(id, async ({ amount, quantity, ...fields }: RepaymentPayload) =>
    (await api.post<Response>(`/supplier-debit-notes/${id}/payments`, toForm({ ...fields, amount: amount?.toString(), quantity: quantity?.toString() }), { timeout: UPLOAD_TIMEOUT_MS })).data.data)

type NoteFile = Pick<SupplierDebitNote, 'id' | 'note_no'>
export const downloadSupplierDebitNote = ({ id, note_no }: NoteFile) => downloadPdf(`/supplier-debit-notes/${id}/pdf`, `Debit-Note-${note_no}`)
export const downloadSupplierUsageProof = ({ id }: Pick<SupplierDebitNote, 'id'>, usage: { id: string; so_no: string }) =>
  downloadPdf(`/supplier-debit-notes/${id}/proofs/${usage.id}`, `Bukti-${usage.so_no}`)
