import type { Inventory, StatusDocument } from '../../api/inventory'

export const STATUS_DOCUMENTS: StatusDocument[] = ['Draft', 'Selesai']

/** Values stored in inventories.type_of_adjustment (the API accepts any label) */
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

export type StockAdjustmentFormValues = {
  companyId: string
  productId: string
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
  product_id: 'productId',
  type_of_adjustment: 'type',
  stock: 'quantity',
  reason: 'reason',
  notes: 'note',
  status_document: 'status',
}

export function isSubtraction(inventory: Pick<Inventory, 'type_of_adjustment'>) {
  return inventory.type_of_adjustment === STOCK_ADJUSTMENT_TYPES.subtract
}

/** "+5 pcs" / "-3 pcs" */
export function formatAdjustedQuantity(inventory: Pick<Inventory, 'type_of_adjustment' | 'stock' | 'product'>) {
  const sign = isSubtraction(inventory) ? '-' : '+'
  const unit = inventory.product?.unit ?? ''
  return `${sign}${inventory.stock.toLocaleString('id-ID')} ${unit}`.trim()
}
