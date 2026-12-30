import type { Path } from 'react-hook-form'
import type { ProductLine } from './materialUsage'

export type BatchFormValues = {
  companyId: string
  name: string
  unitId: string
  stock: string
  /** As on the receipt; null = not filled in */
  totalCost: number | null
  products: ProductLine[]
}

/** Backend validation field -> form field, e.g. items[0].unit_id -> products.0.unitId */
export function toFormField(field: string): Path<BatchFormValues> | null {
  if (field === 'name' || field === 'stock') return field
  if (field === 'unit_id') return 'unitId'
  if (field === 'company_id') return 'companyId'
  if (field === 'total_cost') return 'totalCost'
  const match = field.match(/^items\[(\d+)\]\.(product_id|quantity|unit_id)$/)
  if (!match) return null
  const key = { product_id: 'productId', quantity: 'quantity', unit_id: 'unitId' }[match[2]] as keyof ProductLine
  return `products.${Number(match[1])}.${key}`
}
