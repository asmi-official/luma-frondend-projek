import type { Inventory, StatusDocument } from '../../api/inventory'
import { formatQuantity } from '../../utils/quantity'

export const STATUS_DOCUMENTS: StatusDocument[] = ['Draft', 'Selesai']

/** Values stored in inventories.type_of_adjustment (the API accepts only these) */
export const STOCK_ADJUSTMENT_TYPES = {
  add: 'Tambah Stok',
  subtract: 'Kurangi Stok',
} as const

export type StockAdjustmentType = keyof typeof STOCK_ADJUSTMENT_TYPES

export const STOCK_ADJUSTMENT_REASONS = [
  'Stock Opname',
  'Restock',
  'Barang Rusak',
  'Barang Kedaluwarsa',
  'Barang Hilang',
  'Lainnya',
] as const

export type InventoryItemKind = 'product' | 'ingredient'

export type StockAdjustmentFormValues = {
  companyId: string
  itemKind: InventoryItemKind
  /** The product or ingredient, depending on itemKind */
  itemId: string
  type: StockAdjustmentType
  /** Kept as text so the field can be empty while typing */
  quantity: string
  reason: string
  note: string
  status: StatusDocument
}

/** Maps backend validation fields to form fields, so server errors show under the right input */
export const INVENTORY_SERVER_FIELD_MAP: Record<string, keyof StockAdjustmentFormValues> = {
  company_id: 'companyId',
  product_id: 'itemId',
  ingredient_id: 'itemId',
  type_of_adjustment: 'type',
  stock: 'quantity',
  reason: 'reason',
  notes: 'note',
  status_document: 'status',
}

export function isSubtraction(inventory: Pick<Inventory, 'type_of_adjustment'>) {
  return inventory.type_of_adjustment === STOCK_ADJUSTMENT_TYPES.subtract
}

/** What the document is about, whether that is a product or an ingredient */
export function getInventoryItem({ product, ingredient }: Pick<Inventory, 'product' | 'ingredient'>) {
  if (ingredient) return { name: ingredient.name, code: 'Bahan baku', stock: ingredient.stock, unit: ingredient.unit?.value_param ?? '' }
  return { name: product?.name ?? '-', code: product?.sku ?? '-', stock: product?.stock ?? 0, unit: product?.unit ?? '' }
}

/** "+5 pcs" / "-0,15 kg" */
export function formatAdjustedQuantity(inventory: Pick<Inventory, 'type_of_adjustment' | 'stock' | 'product' | 'ingredient'>) {
  const sign = isSubtraction(inventory) ? '-' : '+'
  return `${sign}${formatQuantity(inventory.stock)} ${getInventoryItem(inventory).unit}`.trim()
}
