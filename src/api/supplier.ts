import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'

export const SUPPLIER_QUERY_KEY = ['suppliers']

/** Who a branch buys its materials from. The bank fields are all filled in or all null */
export type Supplier = {
  id: string
  name: string
  /** WhatsApp number, 08... */
  phone: string | null
  address: string | null
  bank_name: string | null
  bank_account_no: string | null
  bank_account_name: string | null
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
  /** Case-insensitive search on name, WhatsApp number and address */
  search?: string
  page: number
  limit: number
}

/** Sorted by name */
export const suppliersOptions = (query: SupplierListQuery) =>
  queryOptions({
    queryKey: [...SUPPLIER_QUERY_KEY, query],
    queryFn: async () => (await api.get<SupplierListResponse>('/suppliers', { params: query })).data,
  })

/** Empty text clears a field */
export type SupplierPayload = {
  name: string
  phone: string
  address: string
  bank_name: string
  bank_account_no: string
  bank_account_name: string
}

/** With an id: changes that supplier; without: adds one to the branch */
type SaveSupplierPayload = SupplierPayload & ({ id: string } | { company_id: string })

async function saveSupplier(payload: SaveSupplierPayload) {
  if (!('id' in payload)) return (await api.post<SupplierResponse>('/suppliers', payload)).data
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
