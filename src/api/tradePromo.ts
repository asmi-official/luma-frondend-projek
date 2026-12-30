import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { downloadPdf } from './downloadPdf'
import type { OrderItemPayload } from './shop'

export const TRADE_PROMOS_QUERY_KEY = ['trade-promos']

/** waiting_owner = paid by the business itself but made by an employee; active = agreed and locked, usable in Sales Orders on its dates */
export type TradePromoStatus = 'draft' | 'waiting_owner' | 'proposed' | 'revising' | 'active' | 'stopped' | 'cancelled'

/** percent and amount lower the price, goods adds free products */
export type PromoForm = 'percent' | 'amount' | 'goods'
export type PromoFunder = 'supplier' | 'self'
export type PromoGoods = { id: string; name: string; unit: string }
/** What a customer gets for free: a product, a material from Inventory (known by its name), or something whose stock is not kept */
export type FreeGoods = PromoGoods | { id: null; name: string; unit: string; source: 'material' | 'other' }
export type PromoCustomer = { name: string; phone: string }

/** What a supplier wants different, until there is a new proposal */
export type ChangeRequest = { at: string; by: string; text: string }

/** waiting = an order from the online shop that the seller did not accept yet */
export type ClaimState = 'ready' | 'claimed' | 'undelivered' | 'returning' | 'empty' | 'waiting' | 'cancelled'

/** One Sales Order that used a promo. `covered` is the part the promo pays, `claim` what is left of it after returns */
export type PromoUsage = {
  id: string
  sales_order_id: string
  so_no: string
  customer: string
  used_at: string
  received_at: string | null
  bought_quantity: number
  given_amount: number
  covered_amount: number
  given_quantity: number
  covered_quantity: number
  debit_note_id: string | null
  claim: { state: ClaimState; amount: number; quantity: number }
}

/** A promo for Sales Orders, paid by a supplier who agreed to it or by the business itself */
export type TradePromo = {
  id: string
  promo_no: string
  name: string
  status: TradePromoStatus
  funded_by: PromoFunder
  supplier_id: string | null
  supplier_name: string | null
  supplier_contact: string | null
  form: PromoForm
  /** Percent, rupiah per unit, or for goods what the supplier pays per free unit when it replaces them with money */
  value: number
  products: PromoGoods[]
  min_quantity: number
  buy_quantity: number | null
  free_quantity: number | null
  free_product: FreeGoods | null
  /** Rupiah, or free units for goods; null = no limit */
  budget: number | null
  /** YYYY-MM-DD, like the two below */
  starts_on: string
  ends_on: string
  claim_until: string | null
  /** Null = every customer */
  customers: PromoCustomer[] | null
  history: (ChangeRequest & { type: 'proposed' | 'change_requested' })[]
  approved_at: string | null
  approved_by: string | null
  stopped_at: string | null
  stopped_by: string | null
  stop_reason: string | null
  /** Null while the letter never reached the supplier's WhatsApp */
  document_sent_at: string | null
  company_id: string
  company: { id: string; company_name: string } | null
  created_at: string
  /** "Potongan 5%" */
  benefit: string
  /** Null while it is not active */
  period: 'upcoming' | 'running' | 'ended' | null
  change_request: ChangeRequest | null
  used: { orders: number; spent: number; rest: number | null }
}

export type TradePromoDetail = TradePromo & { usages: PromoUsage[] }

type DetailResponse = { data: TradePromoDetail }

export const tradePromoDetailOptions = (id: string) =>
  queryOptions({
    queryKey: [...TRADE_PROMOS_QUERY_KEY, 'detail', id],
    queryFn: async () => (await api.get<DetailResponse>(`/trade-promos/${id}`)).data.data,
  })

export type PromoMaterial = { name: string; unit: string; stock: number }

/** Materials a branch has in Inventory, to give away as they are */
export const promoMaterialsOptions = (company_id: string, search: string) =>
  queryOptions({
    queryKey: [...TRADE_PROMOS_QUERY_KEY, 'materials', company_id, search],
    queryFn: async () => (await api.get<{ data: PromoMaterial[] }>('/trade-promos/materials', { params: { company_id, search: search || undefined } })).data.data,
    placeholderData: keepPreviousData,
  })

export type TradePromoPayload = {
  company_id: string
  name: string
  funded_by: PromoFunder
  supplier_id?: string
  form: PromoForm
  value?: number
  product_ids: string[]
  min_quantity?: number
  buy_quantity?: number
  free_quantity?: number
  free_product_id?: string
  /** Instead of free_product_id when it is not a product */
  free_goods?: { source: 'material' | 'other'; name: string; unit: string }
  budget: number | null
  starts_on: string
  ends_on: string
  claim_until?: string
  customers: PromoCustomer[] | null
  /** Kept without asking anyone yet */
  as_draft: boolean
}

/** With an id it replaces the terms of a promo that is not official yet, and the supplier is asked again */
export const saveTradePromo = async ({ id, ...payload }: TradePromoPayload & { id?: string }) =>
  (await (id ? api.put<DetailResponse>(`/trade-promos/${id}`, payload) : api.post<DetailResponse>('/trade-promos', payload))).data.data

/** Owner only */
export const allowTradePromo = async (id: string) => (await api.post<DetailResponse>(`/trade-promos/${id}/allow`)).data.data

/** Orders that already used it keep it, and can still be claimed */
export const stopTradePromo = async ({ id, reason }: { id: string; reason: string }) => (await api.post<DetailResponse>(`/trade-promos/${id}/stop`, { reason })).data.data

export const resendTradePromo = async (id: string) => (await api.post<DetailResponse>(`/trade-promos/${id}/send`)).data.data

type PromoFile = Pick<TradePromo, 'id' | 'promo_no'>
export const downloadPromoLetter = ({ id, promo_no }: PromoFile) => downloadPdf(`/trade-promos/${id}/letter`, `Surat-Promo-${promo_no}`)
export const downloadPromoReport = ({ id, promo_no }: PromoFile) => downloadPdf(`/trade-promos/${id}/report`, `Laporan-Promo-${promo_no}`)

/** A promo that fits the Sales Order being written, counted by the server the way it is when the order is saved */
export type OrderPromoOffer = Pick<TradePromo, 'id' | 'promo_no' | 'name' | 'form' | 'funded_by' | 'supplier_name' | 'ends_on' | 'min_quantity' | 'free_product' | 'benefit'> & {
  unit: string
  /** Of its limit; null = no limit */
  rest: number | null
  /** What the customer should get, and the part of it the limit still covers. Rupiah, or free units */
  full: number
  covered: number
  /** Why it cannot be used yet, e.g. "minimal 100 botol Parfum Rose" */
  blocked: string | null
  /** The order with `covered` taken off, and with `full` */
  total: number
  full_total: number
}

export type OrderPromoQuery = { company_id: string; customer_phone: string; items: OrderItemPayload[] }

export const orderPromosOptions = (query: OrderPromoQuery) =>
  queryOptions({
    queryKey: [...TRADE_PROMOS_QUERY_KEY, 'for-order', query],
    queryFn: async () => (await api.post<{ data: OrderPromoOffer[] }>('/sales-orders/promos', query)).data.data,
  })
