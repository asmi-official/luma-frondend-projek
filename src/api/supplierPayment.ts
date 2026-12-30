import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import { downloadPdf } from './downloadPdf'
import type { Deduction } from './debt'
import type { PurchasePaymentKind, PurchasePaymentState } from './purchaseOrder'

/** A transfer for a purchase order as its supplier sees it, without a login */
export type SupplierPayment = {
  id: string
  po_no: string
  kind: PurchasePaymentKind
  state: PurchasePaymentState
  amount: number
  /** What the order costs after the deductions below */
  bill_total: number
  deductions: Pick<Deduction, 'kind' | 'no' | 'name' | 'amount'>[]
  /** Still to be paid for this order after it */
  remaining: number
  /** YYYY-MM-DD */
  paid_date: string
  proof: { url: string; is_pdf: boolean }
  received_at: string | null
  received_by: string | null
  is_auto_confirmed: boolean
  /** Without an answer by then it counts as received; null when no deadline runs */
  auto_confirm_at: string | null
  denied_at: string | null
  denied_note: string | null
  cancelled_at: string | null
  cancel_reason: string | null
  branch: { name: string }
  supplier: { name: string; contact: string }
  bank: { name: string; account_no: string; account_name: string }
}

type Response = { data: SupplierPayment }
const paymentKey = (id: string) => ['supplier-payment', id]

export const isSupplierPaymentMissing = (error: unknown) => isAxiosError(error) && error.response?.status === 404

export function useSupplierPayment(id: string) {
  return useQuery({
    queryKey: paymentKey(id),
    queryFn: async () => (await api.get<Response>(`/supplier-payments/${id}`)).data.data,
    retry: (failures, error) => !isSupplierPaymentMissing(error) && failures < 2,
  })
}

export const downloadSupplierPayment = async ({ id, po_no }: Pick<SupplierPayment, 'id' | 'po_no'>) => downloadPdf(`/supplier-payments/${id}/pdf`, `Bukti-Bayar-${po_no}`)

/** `note` says why the money is not there; without it the supplier received the money */
export type SupplierPaymentAnswer = { name: string; note?: string }

export function useAnswerSupplierPayment(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ name, note }: SupplierPaymentAnswer) =>
      (await api.post<Response>(`/supplier-payments/${id}/${note === undefined ? 'received' : 'not-received'}`, { name, note })).data.data,
    onSuccess: (payment) => queryClient.setQueryData(paymentKey(id), payment),
    // The buyer may have cancelled it, or the deadline passed, in the meantime
    onError: () => queryClient.invalidateQueries({ queryKey: paymentKey(id) }),
  })
}
