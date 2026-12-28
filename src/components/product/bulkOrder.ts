import type { Product } from '../../api/product'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'

/** All three are '-' until filled in, e.g. right after the branch became a supplier */
export const formatBulkPrice = ({ bulk_price }: Product) => (bulk_price ? formatRupiahWithPrefix(Number(bulk_price)) : '-')

export const formatMinOrder = ({ min_order, unit }: Product) => (min_order ? `${formatNumber(min_order)} ${unit}` : '-')

export const formatLeadTime = ({ lead_time_days }: Product) => (lead_time_days ? `${formatNumber(lead_time_days)} hari` : '-')
