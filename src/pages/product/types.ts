import type { Selling } from '../../api/businessType'
import type { Product } from '../../api/product'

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
  bulk_price: number
  /** As typed; '' = not filled in */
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
  bulk_price: 0,
  min_order: '',
  lead_time_days: '',
  description: '',
  active: true,
  image: null,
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
  min_order: product.min_order ?? '',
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
  ...(supply && {
    bulk_price: values.bulk_price || ('' as const),
    min_order: values.min_order,
    lead_time_days: values.lead_time_days,
  }),
})
