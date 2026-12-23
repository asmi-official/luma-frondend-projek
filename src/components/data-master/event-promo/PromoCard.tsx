import type { Promo } from '../../../api/promo'
import {
  formatPromoDiscount,
  formatPromoPeriod,
  formatPromoProductNames,
  formatPromoTimeRange,
} from '../../../pages/data-master/event-promo/format'
import type { ActionMenuItem } from '../../global/ActionMenu'
import RecordCard from '../../global/RecordCard'
import RowActionMenu from '../../global/RowActionMenu'
import PromoStatusBadge from './PromoStatusBadge'

type PromoCardProps = {
  promo: Promo
  menuItems: ActionMenuItem[]
  onView: () => void
}

export default function PromoCard({ promo, menuItems, onView }: PromoCardProps) {
  const timeRange = formatPromoTimeRange(promo.start_time, promo.end_time)

  return (
    <RecordCard
      title={promo.name}
      badges={<PromoStatusBadge status={promo.status} />}
      fields={[
        { label: 'Diskon', value: formatPromoDiscount(promo.discount_type, Number(promo.discount_value)) },
        {
          label: 'Periode',
          value: (
            <>
              {formatPromoPeriod(promo.start_date, promo.end_date)}
              {timeRange && <span className="block font-normal text-[#8f99a7]">{timeRange}</span>}
            </>
          ),
        },
        { label: `${promo.products.length} Produk`, value: formatPromoProductNames(promo.products), isWide: true },
      ]}
      menu={<RowActionMenu items={menuItems} ariaLabel={`Aksi untuk ${promo.name}`} />}
      onView={onView}
    />
  )
}
