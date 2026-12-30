import type { Selling } from '../../api/businessType'
import type { Product } from '../../api/product'
import type { PackDraft } from '../../components/global/PackFields'

export type ProductFormValues = {
  name: string
  category: string
  category_id: string
  sku: string
  unit: string
  cost_price: number
  /** null = never chosen: works like typed, and may be offered to be worked out */
  auto_cost: boolean | null
  extra_cost: number
  sell_price: number
  stock: number
  /** Why the stock is typed by hand; asked for a product that is made from materials */
  stock_reason: string
  made_to_order: boolean
  /** The big unit it is also sold in, e.g. karton of 24 */
  pack: PackDraft | null
  pack_price: number
  /** Other businesses cannot order loose units */
  is_pack_only: boolean
  bulk_price: number
  /** As typed; '' = not filled in. In karton when only those are sold */
  min_order: number | ''
  lead_time_days: number | ''
  description: string
  active: boolean
  image: File | null
}

export const EMPTY_PRODUCT: ProductFormValues = {
  name: '',
  category: '',
  category_id: '',
  sku: '',
  unit: '',
  cost_price: 0,
  auto_cost: null,
  extra_cost: 0,
  sell_price: 0,
  stock: 0,
  stock_reason: '',
  made_to_order: false,
  pack: null,
  pack_price: 0,
  is_pack_only: false,
  bulk_price: 0,
  min_order: '',
  lead_time_days: '',
  description: '',
  active: true,
  image: null,
}

/** The minimum order is stored in the small unit, but typed in karton when only those are sold */
const minOrderSize = ({ pack, is_pack_only }: Pick<ProductFormValues, 'pack' | 'is_pack_only'>) => (is_pack_only && pack?.size ? pack.size : 1)

/** The same minimum order after switching between karton and loose units */
export const convertMinOrder = (values: Pick<ProductFormValues, 'pack' | 'is_pack_only' | 'min_order'>, is_pack_only: boolean) =>
  values.min_order === '' ? '' : Math.ceil((Number(values.min_order) * minOrderSize(values)) / minOrderSize({ ...values, is_pack_only }))

const toPackForm = ({ pack_unit, pack_size, pack_price, bulk_price, min_order }: Product) => {
  const pack = pack_unit && pack_size ? { unit: pack_unit, size: pack_size } : null
  const is_pack_only = pack !== null && Boolean(pack_price) && !bulk_price
  return { pack, is_pack_only, pack_price: Number(pack_price ?? 0), min_order: min_order ? Math.ceil(min_order / minOrderSize({ pack, is_pack_only })) : ('' as const) }
}

export const toProductForm = (product: Product): ProductFormValues => ({
  name: product.name,
  category: product.category,
  category_id: product.category_id,
  sku: product.sku,
  unit: product.unit,
  cost_price: Number(product.cost_price),
  auto_cost: product.auto_cost,
  extra_cost: Number(product.extra_cost),
  sell_price: Number(product.sell_price),
  // The amount that can be made is not a stock to start from
  stock: product.made_to_order ? 0 : product.stock,
  stock_reason: '',
  made_to_order: product.made_to_order,
  bulk_price: Number(product.bulk_price ?? 0),
  ...toPackForm(product),
  lead_time_days: product.lead_time_days ?? '',
  description: product.description ?? '',
  active: product.active,
  image: null,
})

/** A stock nobody typed is left out: sales can have changed it while the form was open */
const toStock = ({ stock, stock_reason, made_to_order }: ProductFormValues, saved?: Product) =>
  !made_to_order && (!saved || saved.made_to_order || Number(stock) !== saved.stock) ? { stock, ...(stock_reason.trim() && { stock_reason: stock_reason.trim() }) } : {}

/** Only a choice somebody made is sent, so an untouched product can still be offered an automatic cost */
const toCosting = ({ auto_cost, extra_cost }: ProductFormValues, saved?: Product) => ({
  ...(auto_cost !== null && auto_cost !== saved?.auto_cost && { auto_cost }),
  ...(auto_cost && { extra_cost }),
})

/** Without a karton its fields are sent empty, which takes it off the product */
const toSupply = (values: ProductFormValues) => {
  const { pack, is_pack_only, pack_price, bulk_price, min_order, lead_time_days } = values
  return {
    pack_unit: pack?.unit ?? '',
    pack_size: pack?.size ?? ('' as const),
    pack_price: (pack && pack_price) || ('' as const),
    bulk_price: (!(pack && is_pack_only) && bulk_price) || ('' as const),
    min_order: min_order === '' ? min_order : Number(min_order) * minOrderSize(values),
    lead_time_days,
  }
}

/** Fields the branch does not show are left out, so what was saved there before the type changed is kept */
export const toProductPayload = (values: ProductFormValues, { direct, supply }: Selling, saved?: Product) => ({
  name: values.name,
  category: values.category,
  category_id: values.category_id,
  unit: values.unit,
  cost_price: values.cost_price,
  ...toCosting(values, saved),
  description: values.description,
  active: values.active,
  photo: values.image,
  made_to_order: values.made_to_order,
  ...toStock(values, saved),
  ...(direct && { sell_price: values.sell_price }),
  ...(supply && toSupply(values)),
})
