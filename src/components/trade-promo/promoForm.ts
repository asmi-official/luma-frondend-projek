import type { PromoCustomer, PromoForm, PromoFunder, PromoGoods, TradePromo, TradePromoPayload } from '../../api/tradePromo'
import { toIsoDate } from '../../utils/period'

export type PromoDraft = {
  name: string
  funded_by: PromoFunder
  supplier_id: string
  form: PromoForm
  /** Percent, rupiah per unit, or what one free unit is worth */
  value: number
  products: PromoGoods[]
  min_quantity: number
  buy_quantity: number
  free_quantity: number
  free_product: PromoGoods | null
  /** 0 = no limit */
  budget: number
  /** Counted like the limit; 0 = no maximum */
  max_per_customer: number
  starts_on: string
  ends_on: string
  claim_until: string
  /** Null = every customer */
  customers: PromoCustomer[] | null
}

export type PromoField = keyof PromoDraft
export type PromoErrors = Partial<Record<PromoField, string>>

const MAX_PERCENT = 90

export const newPromo = (): PromoDraft => ({
  name: '',
  funded_by: 'supplier',
  supplier_id: '',
  form: 'percent',
  value: 0,
  products: [],
  min_quantity: 0,
  buy_quantity: 0,
  free_quantity: 0,
  free_product: null,
  budget: 0,
  max_per_customer: 0,
  starts_on: toIsoDate(new Date()),
  ends_on: '',
  claim_until: '',
  customers: null,
})

export const toDraft = (promo: TradePromo): PromoDraft => ({
  name: promo.name,
  funded_by: promo.funded_by,
  supplier_id: promo.supplier_id ?? '',
  form: promo.form,
  value: promo.value,
  products: promo.products,
  min_quantity: promo.min_quantity,
  buy_quantity: promo.buy_quantity ?? 0,
  free_quantity: promo.free_quantity ?? 0,
  free_product: promo.free_product,
  budget: promo.budget ?? 0,
  max_per_customer: promo.max_per_customer ?? 0,
  starts_on: promo.starts_on,
  ends_on: promo.ends_on,
  claim_until: promo.claim_until ?? '',
  customers: promo.customers,
})

/** What the change means for the other fields: a percentage is not an amount, and free goods go with one product */
export function withForm(draft: PromoDraft, form: PromoForm): PromoDraft {
  const switchesGoods = (form === 'goods') !== (draft.form === 'goods')
  return { ...draft, form, value: 0, ...(switchesGoods && { budget: 0, max_per_customer: 0, products: draft.products.slice(0, 1) }) }
}

/** The same questions the API asks, so the answers show before anything is sent */
export function findProblems(draft: PromoDraft): PromoErrors {
  const { name, funded_by, supplier_id, form, value, products, buy_quantity, free_quantity, free_product, budget, max_per_customer, starts_on, ends_on, claim_until, customers } = draft
  const isGoods = form === 'goods'
  const isSupplier = funded_by === 'supplier'
  const errors: PromoErrors = {}
  if (!name.trim()) errors.name = 'Nama promo wajib diisi'
  if (isSupplier && !supplier_id) errors.supplier_id = 'Supplier wajib dipilih'
  if (products.length === 0) errors.products = isGoods ? 'Pilih barang yang dibeli' : 'Pilih barang yang ikut promo'
  if (isGoods && buy_quantity === 0) errors.buy_quantity = 'Wajib diisi'
  if (isGoods && free_quantity === 0) errors.free_quantity = 'Wajib diisi'
  if (isGoods && !free_product) errors.free_product = 'Pilih barang gratisnya'
  if (value === 0 && (!isGoods || isSupplier)) errors.value = 'Wajib diisi'
  if (form === 'percent' && value > MAX_PERCENT) errors.value = `Maksimal ${MAX_PERCENT}%`
  if (budget > 0 && max_per_customer > budget) errors.max_per_customer = 'Tidak boleh lebih besar dari limitnya'
  else if (isGoods && max_per_customer > 0 && max_per_customer < free_quantity) errors.max_per_customer = `Minimal ${free_quantity}, sebanyak gratisnya`
  if (!starts_on) errors.starts_on = 'Wajib diisi'
  if (!ends_on) errors.ends_on = 'Wajib diisi'
  else if (ends_on < starts_on) errors.ends_on = 'Tidak boleh sebelum tanggal mulai'
  if (isSupplier && !claim_until) errors.claim_until = 'Batas klaim wajib diisi'
  else if (isSupplier && claim_until < ends_on) errors.claim_until = 'Tidak boleh sebelum promo selesai'
  if (customers?.length === 0) errors.customers = 'Pilih customer-nya, atau pilih Semua customer'
  return errors
}

export function toPayload(draft: PromoDraft, company_id: string, as_draft: boolean): TradePromoPayload {
  const { name, funded_by, supplier_id, form, value, products, min_quantity, buy_quantity, free_quantity, free_product, budget, max_per_customer, starts_on, ends_on, claim_until, customers } = draft
  const isSupplier = funded_by === 'supplier'
  return {
    company_id,
    name: name.trim(),
    funded_by,
    ...(isSupplier && { supplier_id, claim_until }),
    form,
    ...(form === 'goods' ? { buy_quantity, free_quantity, free_product_id: free_product?.id } : { min_quantity: Math.max(1, min_quantity) }),
    ...((form !== 'goods' || isSupplier) && { value }),
    product_ids: products.map(({ id }) => id),
    budget: budget || null,
    max_per_customer: max_per_customer || null,
    starts_on,
    ends_on,
    customers,
    as_draft,
  }
}

/** The field of the form an error of the API belongs to */
export function toPromoField(name: string): PromoField | null {
  const field = name.replace(/\[.*$/, '')
  if (field === 'product_ids') return 'products'
  if (field === 'free_product_id') return 'free_product'
  return field in newPromo() ? (field as PromoField) : null
}
