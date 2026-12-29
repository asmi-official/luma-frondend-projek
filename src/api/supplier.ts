import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'

export const SUPPLIER_QUERY_KEY = ['suppliers']

/** Who a branch buys its materials from. Only the email may be missing */
export type Supplier = {
  id: string
  name: string
  /** The person in charge: who a purchase order goes to */
  contact_name: string
  /** WhatsApp number of the person in charge, 08... */
  phone: string
  email: string | null
  address: string
  bank_name: string
  bank_account_no: string
  bank_account_name: string
  /** false = no longer used; the data stays */
  active: boolean
  /** The branch that buys from this supplier */
  company_id: string
  created_at: string
  updated_at: string
}

type SupplierResponse = { status: string; message: string; data: Supplier }

type SupplierListResponse = {
  status: string
  message: string
  data: Supplier[]
  meta: { page: number; limit: number; total: number; total_pages: number }
}

export type SupplierListQuery = {
  company_id: string
  /** Case-insensitive search on name, person in charge, WhatsApp number, email and address */
  search?: string
  active?: boolean
  page: number
  limit: number
}

/** Sorted by name */
export const suppliersOptions = (query: SupplierListQuery) =>
  queryOptions({
    queryKey: [...SUPPLIER_QUERY_KEY, query],
    queryFn: async () => (await api.get<SupplierListResponse>('/suppliers', { params: query })).data,
  })

export type SupplierPayload = {
  name: string
  contact_name: string
  phone: string
  /** Empty = none */
  email: string
  address: string
  bank_name: string
  bank_account_no: string
  bank_account_name: string
  active: boolean
}

/** With an id: changes only the fields that are sent; without: adds one to the branch */
type SaveSupplierPayload = (Partial<SupplierPayload> & { id: string }) | (SupplierPayload & { company_id: string })

async function saveSupplier(payload: SaveSupplierPayload) {
  if ('company_id' in payload) return (await api.post<SupplierResponse>('/suppliers', payload)).data
  const { id, ...changes } = payload
  return (await api.put<SupplierResponse>(`/suppliers/${id}`, changes)).data
}

export function useSaveSupplier() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveSupplier,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SUPPLIER_QUERY_KEY }),
  })
}

export function useDeleteSupplier() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => (await api.delete(`/suppliers/${id}`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SUPPLIER_QUERY_KEY }),
  })
}
