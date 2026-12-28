import type { Selling } from '../../api/businessType'
import type { Product } from '../../api/product'

export type ProductFormValues = {
  name: string
  category: string
  category_id: string
  sku: string
  unit: string
  cost_price: number
  sell_price: number
  stock: number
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
  sell_price: 0,
  stock: 0,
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
  sell_price: Number(product.sell_price),
  stock: product.stock,
  bulk_price: Number(product.bulk_price ?? 0),
  min_order: product.min_order ?? '',
  lead_time_days: product.lead_time_days ?? '',
  description: product.description ?? '',
  active: product.active,
  image: null,
})

/** Fields the branch does not show are left out, so what was saved there before the type changed is kept */
export const toProductPayload = (values: ProductFormValues, { direct, supply }: Selling) => ({
  name: values.name,
  category: values.category,
  category_id: values.category_id,
  unit: values.unit,
  cost_price: values.cost_price,
  description: values.description,
  active: values.active,
  photo: values.image,
  ...(direct && { sell_price: values.sell_price, stock: values.stock }),
  ...(supply && {
    bulk_price: values.bulk_price || ('' as const),
    min_order: values.min_order,
    lead_time_days: values.lead_time_days,
  }),
})
