import type { MenuPromo } from '../../api/customerMenu'
import { formatPromoBenefit, formatPromoTimeRange } from '../../pages/data-master/event-promo/format'
import { formatShortMonthDate } from '../../utils/date'

/** "Diskon 20%", "Diskon Rp 5.000" or "Harga Spesial" */
export const promoLabel = ({ discount_type, discount_value }: MenuPromo) => formatPromoBenefit(discount_type, discount_value)

/** "Sampai 31 Des 2026, jam 07:00 – 23:00" */
export function promoPeriod({ end_date, start_time, end_time }: MenuPromo) {
  const hours = formatPromoTimeRange(start_time, end_time)
  return `Sampai ${formatShortMonthDate(end_date)}${hours ? `, jam ${hours}` : ''}`
}
