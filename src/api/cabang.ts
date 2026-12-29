import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { buildListQueryParams, type ListQueryParams } from '../lib/queryFilter'

export const CABANG_QUERY_KEY = ['cabangs']
/** Branch manager account (users.type_user = 'pengelola_cabang'), returned by the detail endpoint */
export type CabangManager = {
  id: string
  username: string
  full_name: string
  email: string
  phone: string
  role: string
}

// Every company of the owner: the head office (company_cabang = false) and its branches (true).
// /cabangs is their dedicated route
export type Cabang = {
  id: string
  company_name: string
  company_code: string
  company_cabang: boolean
  address: string | null
  phone: string | null
  /** "HH:mm:ss" */
  open_time: string | null
  /** "HH:mm:ss" */
  close_time: string | null
  /** Percent added to every sale, e.g. "11.00"; "0.00" = no tax */
  tax_rate: string
  /** Layanan & Penjualan, Supply Chain, or Keduanya; see useBusinessTypes */
  business_type_id: string
  /** Where Sales Order customers can transfer to; all three or none */
  bank_name: string | null
  bank_account_no: string | null
  bank_account_name: string | null
  user_id: string
  owner_id: string | null
  /** The owner's head-office company */
  header_id: string | null
  /** Detail only; always null for the head office, which is managed by the owner */
  manager?: CabangManager | null
  created_at: string
  created_by: string
  updated_at: string
  updated_by: string
  deleted_at: string | null
  deleted_by: string | null
}

export type CabangColumn =
  | 'id'
  | 'company_name'
  | 'company_code'
  | 'company_cabang'
  | 'address'
  | 'phone'
  | 'open_time'
  | 'close_time'
  | 'header_id'
  | 'created_at'
  | 'created_by'
  | 'updated_at'
  | 'updated_by'

export type CabangListMeta = {
  page: number
  limit: number
  total: number
  total_pages: number
}

export type CabangListResponse = {
  status: string
  message: string
  data: Cabang[]
  meta: CabangListMeta
}

export type CabangListQuery = ListQueryParams<CabangColumn> & {
  search?: string
}

export async function getCabangs(query?: CabangListQuery) {
  const { search, ...rest } = query ?? {}
  const params = query ? buildListQueryParams(rest) : undefined

  if (search) params!.search = search

  const { data } = await api.get<CabangListResponse>('/cabangs', { params })
  return data
}

export const cabangsOptions = (query?: CabangListQuery) =>
  queryOptions({
    queryKey: [...CABANG_QUERY_KEY, query],
    queryFn: () => getCabangs(query),
  })

export function useCabangs(query?: CabangListQuery) {
  return useQuery(cabangsOptions(query))
}

/** Optional branch manager account, created together with the branch */
export type CabangManagerPayload = {
  username: string
  full_name: string
  email: string
  password: string
  role: string
  phone: string
}

export type CreateCabangPayload = {
  company_name: string
  address: string
  phone: string
  /** "HH:mm" or "HH:mm:ss" */
  open_time: string
  close_time: string
  /** Percent, 0 to 100 */
  tax_rate?: number
  /** Empty = Layanan & Penjualan */
  business_type_id?: string
  bank_name?: string
  bank_account_no?: string
  bank_account_name?: string
  manager?: CabangManagerPayload | null
}

export type CabangMutationResponse = {
  status: string
  message: string
  data: Cabang
}

export async function createCabang(payload: CreateCabangPayload) {
  const { data } = await api.post<CabangMutationResponse>('/cabangs', payload)
  return data
}

export function useCreateCabang() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createCabang,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CABANG_QUERY_KEY })
    },
  })
}

export type UpdateCabangPayload = Partial<Omit<CreateCabangPayload, 'manager'>> & {
  id: string
  /**
   * Branches only (the API rejects it for the head office). Creates the manager account when the
   * branch has none, otherwise updates only the fields sent; password is changed only when sent.
   */
  manager?: Partial<CabangManagerPayload>
}

export async function updateCabang({ id, ...payload }: UpdateCabangPayload) {
  const { data } = await api.put<CabangMutationResponse>(`/cabangs/${id}`, payload)
  return data
}

export function useUpdateCabang() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateCabang,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CABANG_QUERY_KEY })
    },
  })
}

export type CabangDetailResponse = {
  status: string
  message: string
  data: Cabang
}

export async function getCabangDetail(id: string) {
  const { data } = await api.get<CabangDetailResponse>(`/cabangs/${id}`)
  return data
}

export function useCabangDetail(id: string | undefined) {
  return useQuery({
    queryKey: [...CABANG_QUERY_KEY, id],
    queryFn: () => getCabangDetail(id as string),
    enabled: !!id,
  })
}

/** Paid sales (with tax) and final expenses of one branch */
export type BranchTotals = {
  company_id: string
  sales_total: number
  transaction_count: number
  expense_total: number
  expense_count: number
}

export type BranchActivity = {
  type: 'sale' | 'expense' | 'stock_in'
  id: string
  /** Transaction number, expense number or name of the stock */
  title: string
  /** Products sold, supplier or incoming amount */
  detail: string | null
  /** null for incoming stock */
  amount: number | null
  user_name: string | null
  created_at: string
}

export type BranchSummary = {
  today: BranchTotals
  /** From the 1st of this month until today */
  month: BranchTotals
  low_stock: { count: number; items: { id: string; name: string; category: string; stock: number; unit: string }[] }
  activities: BranchActivity[]
}

/** Today's figures of every branch the user may open */
export function useBranchTodayTotals() {
  return useQuery({
    queryKey: [...CABANG_QUERY_KEY, 'today-totals'],
    queryFn: async () => (await api.get<{ data: BranchTotals[] }>('/cabangs/today-totals')).data.data,
  })
}

export function useBranchSummary(id: string) {
  return useQuery({
    queryKey: [...CABANG_QUERY_KEY, id, 'summary'],
    queryFn: async () => (await api.get<{ data: BranchSummary }>(`/cabangs/${id}/summary`)).data.data,
  })
}

export type DeleteCabangResponse = {
  status: string
  message: string
  data: null
}

export async function deleteCabang(id: string) {
  const { data } = await api.delete<DeleteCabangResponse>(`/cabangs/${id}`)
  return data
}

export function useDeleteCabang() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteCabang,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CABANG_QUERY_KEY })
    },
  })
}
