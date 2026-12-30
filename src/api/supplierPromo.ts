import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import { downloadPdf } from './downloadPdf'
import type { PromoForm, TradePromo } from './tradePromo'

/** A promo as the supplier who pays for it sees it, without a login: never the selling price, or the contact details of a customer */
export type SupplierPromo = {
  id: string
  /** Sent back with the answer, so nobody agrees to terms that just changed */
  version: number
  promo_no: string
  name: string
  status: Exclude<TradePromo['status'], 'draft' | 'waiting_owner'>
  form: PromoForm
  benefit: string
  terms: { label: string; value: string }[]
  period: TradePromo['period']
  unit: string
  free_unit: string | null
  seller: { name: string; issued_by: string | null }
  supplier: { name: string; contact: string }
  change_request: string | null
  approved_at: string | null
  approved_by: string | null
  stopped_at: string | null
  stop_reason: string | null
  /** Rupiah, or free units */
  report: { spent: number; rest: number | null }
  usages: { id: string; so_no: string; customer: string; used_at: string; bought_quantity: number; discount?: number; free_quantity?: number }[]
}

type Response = { data: SupplierPromo }
const promoKey = (id: string) => ['supplier-promo', id]

export const isSupplierPromoMissing = (error: unknown) => isAxiosError(error) && error.response?.status === 404

export function useSupplierPromo(id: string) {
  return useQuery({
    queryKey: promoKey(id),
    queryFn: async () => (await api.get<Response>(`/supplier-promos/${id}`)).data.data,
    retry: (failures, error) => !isSupplierPromoMissing(error) && failures < 2,
  })
}

export type PromoAnswer = { step: 'approve' | 'change-request' | 'stop'; name: string; note?: string; version: number }

export function useAnswerSupplierPromo(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ step, ...answer }: PromoAnswer) => (await api.post<Response>(`/supplier-promos/${id}/${step}`, answer)).data.data,
    onSuccess: (promo) => queryClient.setQueryData(promoKey(id), promo),
    // The terms may have been changed or withdrawn in the meantime
    onError: () => queryClient.invalidateQueries({ queryKey: promoKey(id) }),
  })
}

type PromoFile = Pick<SupplierPromo, 'id' | 'promo_no'>
export const downloadSupplierPromoLetter = ({ id, promo_no }: PromoFile) => downloadPdf(`/supplier-promos/${id}/letter`, `Surat-Promo-${promo_no}`)
export const downloadSupplierPromoReport = ({ id, promo_no }: PromoFile) => downloadPdf(`/supplier-promos/${id}/report`, `Laporan-Promo-${promo_no}`)
