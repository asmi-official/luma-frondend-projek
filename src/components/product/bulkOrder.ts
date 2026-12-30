import type { Product } from '../../api/product'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'

/** Other businesses can only order it per karton */
const isPackOnly = ({ bulk_price, pack_price, pack_size }: Product) => !bulk_price && Boolean(pack_price && pack_size)

export const formatPackPrice = ({ pack_price }: Product) => (pack_price ? formatRupiahWithPrefix(Number(pack_price)) : '-')

/** All three are '-' until filled in, e.g. right after the branch became a supplier */
export const formatBulkPrice = (product: Product) => {
  if (isPackOnly(product)) return `${formatPackPrice(product)} / ${product.pack_unit}`
  return product.bulk_price ? formatRupiahWithPrefix(Number(product.bulk_price)) : '-'
}

export const formatMinOrder = (product: Product) => {
  const { min_order, unit, pack_unit, pack_size } = product
  if (!min_order) return '-'
  return isPackOnly(product) ? `${formatNumber(Math.ceil(min_order / pack_size!))} ${pack_unit}` : `${formatNumber(min_order)} ${unit}`
}

export const formatLeadTime = ({ lead_time_days }: Product) => (lead_time_days ? `${formatNumber(lead_time_days)} hari` : '-')
