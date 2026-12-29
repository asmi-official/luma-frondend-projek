import type { Product } from '../../api/product'
import { formatNumber } from '../../utils/currency'

const LOW_STOCK_LIMIT = 10

export const isLowStock = ({ stock }: Pick<Product, 'stock'>) => stock <= LOW_STOCK_LIMIT

/** "Stok 120 botol", or "Bisa dibuat 40 gelas" for a product without a stock of its own */
export const describeStock = ({ stock, unit, made_to_order }: Pick<Product, 'stock' | 'unit' | 'made_to_order'>) => `${made_to_order ? 'Bisa dibuat' : 'Stok'} ${formatNumber(stock)} ${unit}`

/** Why a product cannot be sold now, in words a cashier can pass on. Null when it can */
export function soldOutReason({ stock, made_to_order, missing_materials = [] }: Pick<Product, 'stock' | 'made_to_order' | 'missing_materials'>) {
  if (stock > 0) return null
  if (!made_to_order) return 'Stok habis'
  return missing_materials.length > 0 ? `Bahan baku habis: ${missing_materials.join(', ')}` : 'Bahan baku belum diisi'
}
