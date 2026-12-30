import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import type { Pack } from '../utils/pack'
import type { ClaimType } from './debitNote'
import { UPLOAD_TIMEOUT_MS } from './deliveryOrder'
import { downloadPdf } from './downloadPdf'
import { toForm, type Material } from './purchaseOrder'
import type { ChangeRequest, TradePromo } from './tradePromo'

export const AGREEMENTS_QUERY_KEY = ['agreements']

/** waiting = not agreed to by the supplier yet, running = agreed and not past its last day */
export type AgreementStage = 'waiting' | 'running' | 'history'

/** A promo or an agreement with a supplier, in one list */
export type Agreement = {
  id: string
  type: ClaimType
  no: string
  name: string
  /** Null for a promo the business pays for itself */
  supplier_name: string | null
  starts_on: string
  ends_on: string
  status: TradePromo['status']
  company_id: string
  /** What can be billed now; null when that is only known with an expense, or when it is not possible */
  claimable: { amount: number; quantity: number | null; unit: string | null } | null
}

type Paged<T> = { data: T[]; meta: { page: number; limit: number; total: number; total_pages: number } }

export type AgreementQuery = { type?: ClaimType; stage?: AgreementStage; search?: string; company_id?: string; page: number; limit: number }

export const agreementsOptions = (query: AgreementQuery) =>
  queryOptions({
    queryKey: [...AGREEMENTS_QUERY_KEY, query],
    queryFn: async () => (await api.get<Paged<Agreement>>('/agreements', { params: query })).data,
  })

/** What a supplier agreed one product costs. `price` per `unit`, also when it was agreed per karton */
export type AgreedPrice = Pack & { name: string; unit_id: string; unit: string; price: number }

/** A price for every purchase order, or a cost the supplier takes on */
export type SupplierAgreement = {
  id: string
  agreement_no: string
  kind: 'price' | 'cost'
  /** Of a cost, e.g. "Ongkir ke gudang" */
  name: string
  /** What it is about, for a list or title */
  title: string
  status: Exclude<TradePromo['status'], 'waiting_owner'>
  period: TradePromo['period']
  supplier_id: string
  supplier_name: string
  supplier_contact: string
  prices: AgreedPrice[] | null
  /** Per purchase order; null = all of it */
  max_amount: number | null
  /** YYYY-MM-DD, like the one below */
  starts_on: string
  ends_on: string
  proof_url: string | null
  history: TradePromo['history']
  approved_at: string | null
  approved_by: string | null
  stopped_at: string | null
  stopped_by: string | null
  stop_reason: string | null
  document_sent_at: string | null
  change_request: ChangeRequest | null
  company_id: string
  created_at: string
}

type DetailResponse = { data: SupplierAgreement }

export const supplierAgreementOptions = (id: string) =>
  queryOptions({
    queryKey: [...AGREEMENTS_QUERY_KEY, 'detail', id],
    queryFn: async () => (await api.get<DetailResponse>(`/supplier-agreements/${id}`)).data.data,
  })

/** What the branch bought before, for someone who may not open purchase orders */
export const agreementMaterialsOptions = (query: { company_id: string; search?: string }) =>
  queryOptions({
    queryKey: [...AGREEMENTS_QUERY_KEY, 'materials', query],
    queryFn: async () => (await api.get<{ data: Material[] }>('/supplier-agreements/materials', { params: query })).data.data,
  })

/** `price` per karton when the pack is filled in; the unit only for something that was never bought before */
export type AgreedPricePayload = { name: string; price: number; pack_unit?: string; pack_size?: number; unit_id?: string }

type Terms = { kind: 'price'; prices: AgreedPricePayload[] } | { kind: 'cost'; name: string; max_amount: number | null }
export type SupplierAgreementPayload = Terms & { id?: string; company_id: string; supplier_id: string; starts_on: string; ends_on: string; proof?: File; /** Kept without asking the supplier yet */ as_draft: boolean }

/** With an id it replaces what the supplier did not agree to yet, and asks it again */
export const saveSupplierAgreement = async ({ id, proof, as_draft, ...payload }: SupplierAgreementPayload) => {
  const { company_id, supplier_id, starts_on, ends_on, kind } = payload
  const terms = payload.kind === 'price' ? { prices: JSON.stringify(payload.prices) } : { name: payload.name, max_amount: payload.max_amount?.toString() }
  const data = toForm({ company_id, supplier_id, starts_on, ends_on, kind, ...terms, as_draft: String(as_draft), proof })
  return (await api.request<DetailResponse>({ method: id ? 'put' : 'post', url: id ? `/supplier-agreements/${id}` : '/supplier-agreements', data, timeout: UPLOAD_TIMEOUT_MS })).data.data
}

/** Orders and expenses from before stay covered */
export const stopSupplierAgreement = async ({ id, reason }: { id: string; reason: string }) => (await api.post<DetailResponse>(`/supplier-agreements/${id}/stop`, { reason })).data.data

export const resendSupplierAgreement = async (id: string) => (await api.post<DetailResponse>(`/supplier-agreements/${id}/send`)).data.data

export const downloadSupplierAgreement = ({ id, agreement_no }: Pick<SupplierAgreement, 'id' | 'agreement_no'>) => downloadPdf(`/supplier-agreements/${id}/pdf`, `Kesepakatan-${agreement_no}`)

/** A product that already has an agreed price with this supplier, so its price was already cut on the purchase order */
export type PriceOverlap = { name: string; unit: string; price: number; agreement_no: string }

export const priceOverlapOptions = (query: { company_id: string; supplier_id: string; names: string[] }) =>
  queryOptions({
    queryKey: [...AGREEMENTS_QUERY_KEY, 'price-overlap', query],
    queryFn: async () => (await api.get<{ data: PriceOverlap[] }>('/supplier-agreements/price-overlap', { params: { ...query, names: query.names.join(',') } })).data.data,
  })
