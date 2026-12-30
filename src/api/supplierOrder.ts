import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import { downloadPdf } from './downloadPdf'
import type { Installment, PaymentTerm } from './paymentTerms'
import type { PurchaseOrderStatus } from './purchaseOrder'
import type { Pack } from '../utils/pack'

/** A purchase order as its supplier sees it, without a login */
export type SupplierOrder = {
  id: string
  po_no: string
  status: PurchaseOrderStatus
  /** YYYY-MM-DD */
  needed_date: string
  delivery_address: string
  note: string | null
  total: number
  /** Already off the total */
  discount_amount: string
  payment_term: PaymentTerm
  schedule: Installment[]
  approved_at: string | null
  approved_by: string | null
  change_requested_at: string | null
  change_request: string | null
  received_at: string | null
  cancel_reason: string | null
  branch: { name: string }
  supplier: { name: string; contact: string }
  bank: { name: string; account_no: string; account_name: string }
  items: (Pack & { id: string; name: string; unit: string; quantity: number; price: number; is_bonus: boolean })[]
  /** Which customers got the bonus; without prices and phone numbers */
  bonus_report: { id: string; so_no: string; customer: string; shared_at: string; name: string | null; unit: string | null; quantity: number | null; amount: number | null }[]
}

type Response = { data: SupplierOrder }
const orderKey = (id: string) => ['supplier-order', id]

export const isSupplierOrderMissing = (error: unknown) => isAxiosError(error) && error.response?.status === 404

export function useSupplierOrder(id: string) {
  return useQuery({
    queryKey: orderKey(id),
    queryFn: async () => (await api.get<Response>(`/supplier-orders/${id}`)).data.data,
    retry: (failures, error) => !isSupplierOrderMissing(error) && failures < 2,
  })
}

export const downloadSupplierOrder = async ({ id, po_no }: Pick<SupplierOrder, 'id' | 'po_no'>) => downloadPdf(`/supplier-orders/${id}/pdf`, `Purchase-Order-${po_no}`)

export const downloadSupplierBonusReport = async ({ id, po_no }: Pick<SupplierOrder, 'id' | 'po_no'>) => downloadPdf(`/supplier-orders/${id}/bonus-report`, `Laporan-Bonus-${po_no}`)

/** `change` is what has to be different; without it the supplier agrees */
export type SupplierAnswer = { name: string; change?: string }

export function useAnswerSupplierOrder(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ name, change }: SupplierAnswer) =>
      (await api.post<Response>(`/supplier-orders/${id}/${change === undefined ? 'approve' : 'change-request'}`, { name, change })).data.data,
    onSuccess: (order) => queryClient.setQueryData(orderKey(id), order),
    // The buyer may have cancelled it in the meantime
    onError: () => queryClient.invalidateQueries({ queryKey: orderKey(id) }),
  })
}
