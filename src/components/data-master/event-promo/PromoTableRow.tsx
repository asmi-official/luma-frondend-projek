import type { Promo } from '../../../api/promo'
import {
  formatPromoDiscount,
  formatPromoPeriod,
  formatPromoProductNames,
  formatPromoTimeRange,
} from '../../../pages/data-master/event-promo/format'
import type { ActionMenuItem } from '../../global/ActionMenu'
import RowActionMenu from '../../global/RowActionMenu'
import PromoStatusBadge from './PromoStatusBadge'

type PromoTableRowProps = {
  promo: Promo
  isAlternate: boolean
  menuItems: ActionMenuItem[]
}

export default function PromoTableRow({ promo, isAlternate, menuItems }: PromoTableRowProps) {
  const timeRange = formatPromoTimeRange(promo.start_time, promo.end_time)

  return (
    <div className={`flex h-16 w-full items-center ${isAlternate ? 'bg-[#fafafb]' : 'bg-white'}`}>
      <div className="flex min-w-0 flex-1 flex-col gap-[3px] pr-6 pl-4">
        <p className="truncate text-sm leading-[normal] font-semibold text-[#20242d]">{promo.name}</p>
        <p className="truncate text-xs leading-[normal] text-[#8f99a7]">{promo.description}</p>
      </div>

      <div className="flex w-[236px] shrink-0 flex-col gap-[3px] pr-6">
        <p className="text-sm leading-[normal] font-medium whitespace-nowrap text-[#20242d]">
          {promo.products.length} Produk
        </p>
        <p className="truncate text-xs leading-[normal] text-[#8f99a7]">{formatPromoProductNames(promo.products)}</p>
      </div>

      <div className="flex w-[136px] shrink-0 items-center">
        <p className="text-sm leading-[normal] font-medium whitespace-nowrap text-[#20242d]">
          {formatPromoDiscount(promo.discount_type, Number(promo.discount_value))}
        </p>
      </div>

      <div className="flex w-[196px] shrink-0 flex-col gap-1">
        <p className="text-[13px] leading-[normal] whitespace-nowrap text-[#4a5261]">
          {formatPromoPeriod(promo.start_date, promo.end_date)}
        </p>
        {timeRange && <p className="text-xs leading-[normal] whitespace-nowrap text-[#8f99a7]">{timeRange}</p>}
      </div>

      <div className="flex w-[160px] shrink-0 items-center">
        <PromoStatusBadge status={promo.status} />
      </div>

      <div className="flex w-[84px] shrink-0 items-center">
        <RowActionMenu items={menuItems} ariaLabel={`Aksi untuk ${promo.name}`} />
      </div>
    </div>
  )
}
