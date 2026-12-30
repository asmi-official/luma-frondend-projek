import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import { downloadPdf } from './downloadPdf'
import type { ReturnKind, ReturnOrderStatus, ReturnResolution } from './returnOrder'
import type { Pack } from '../utils/pack'

/** The answer is sent on to WhatsApp before it returns */
const ANSWER_TIMEOUT_MS = 25_000

/** A return as the customer or the supplier sees it, without a login */
export type PublicReturn = {
  id: string
  /** Goes up with every proposal, so an answer cannot be about an older one */
  version: number
  return_no: string
  type: 'sales' | 'purchase'
  kind: ReturnKind
  status: ReturnOrderStatus
  resolution: ReturnResolution
  reason: string
  photo_url: string | null
  seller: { name: string; approved_by: string; approved_at: string }
  party: { name: string; contact: string; approved_by: string | null; approved_at: string | null }
  source_no: string
  items: (Pack & { name: string; unit: string; quantity: number; price: number })[]
  refund_amount: number | null
  /** Taken off the unpaid bill, and what is transferred */
  offset_amount: number
  cash_amount: number
  /** What of the order is still going to be delivered */
  kept_items: string | null
  /** The money goes to them, so they have to say where */
  needs_account: boolean
  refund_account: string | null
  refund_proof_url: string | null
  /** What they asked for, while the new proposal is not there yet */
  change_request: string | null
  finished_at: string | null
  cancelled_at: string | null
  cancel_reason: string | null
}

type Response = { data: PublicReturn }
const returnKey = (id: string) => ['return-document', id]

export const isReturnMissing = (error: unknown) => isAxiosError(error) && error.response?.status === 404

export function useReturnDocument(id: string) {
  return useQuery({
    queryKey: returnKey(id),
    queryFn: async () => (await api.get<Response>(`/return-documents/${id}`)).data.data,
    retry: (failures, error) => !isReturnMissing(error) && failures < 2,
  })
}

function useAnswer<T extends object>({ id, version }: Pick<PublicReturn, 'id' | 'version'>, action: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (answer: T) => (await api.post<Response>(`/return-documents/${id}/${action}`, { ...answer, version }, { timeout: ANSWER_TIMEOUT_MS })).data.data,
    onSuccess: (latest) => queryClient.setQueryData(returnKey(id), latest),
    // Refused because the proposal changed: show the one that counts now
    onError: () => queryClient.invalidateQueries({ queryKey: returnKey(id) }),
  })
}

export const useApproveReturn = (row: PublicReturn) => useAnswer<{ name: string; account?: string }>(row, 'approve')
export const useRequestReturnChange = (row: PublicReturn) => useAnswer<{ name: string; note: string }>(row, 'change-request')

export const downloadReturnDocument = ({ id, return_no }: Pick<PublicReturn, 'id' | 'return_no'>) => downloadPdf(`/return-documents/${id}/pdf`, `Return-${return_no}`)
