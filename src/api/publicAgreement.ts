import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import { downloadPdf } from './downloadPdf'
import type { SupplierAgreement } from './supplierAgreement'

/** An agreed price or cost as the supplier sees it, without a login */
export type PublicAgreement = Pick<SupplierAgreement, 'id' | 'agreement_no' | 'kind' | 'period' | 'proof_url' | 'created_at' | 'approved_at' | 'approved_by' | 'stopped_at' | 'stop_reason'> & {
  /** Sent back with the answer, so nobody agrees to terms that just changed */
  version: number
  status: Exclude<SupplierAgreement['status'], 'draft'>
  terms: { label: string; value: string }[]
  seller: { name: string; issued_by: string | null }
  supplier: { name: string; contact: string }
  change_request: string | null
}

type Response = { data: PublicAgreement }
const agreementKey = (id: string) => ['public-agreement', id]

export const isPublicAgreementMissing = (error: unknown) => isAxiosError(error) && error.response?.status === 404

export function usePublicAgreement(id: string) {
  return useQuery({
    queryKey: agreementKey(id),
    queryFn: async () => (await api.get<Response>(`/public-supplier-agreements/${id}`)).data.data,
    retry: (failures, error) => !isPublicAgreementMissing(error) && failures < 2,
  })
}

export type PublicAgreementAnswer = { step: 'approve' | 'change-request'; name: string; note?: string; version: number }

export function useAnswerPublicAgreement(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ step, ...answer }: PublicAgreementAnswer) => (await api.post<Response>(`/public-supplier-agreements/${id}/${step}`, answer)).data.data,
    onSuccess: (agreement) => queryClient.setQueryData(agreementKey(id), agreement),
    // The terms may have been changed or withdrawn in the meantime
    onError: () => queryClient.invalidateQueries({ queryKey: agreementKey(id) }),
  })
}

export const downloadPublicAgreement = ({ id, agreement_no }: Pick<PublicAgreement, 'id' | 'agreement_no'>) => downloadPdf(`/public-supplier-agreements/${id}/pdf`, `Kesepakatan-${agreement_no}`)
