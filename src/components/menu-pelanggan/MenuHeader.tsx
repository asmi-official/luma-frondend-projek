import { Clock, MapPin } from 'lucide-react'
import type { CustomerMenu } from '../../api/customerMenu'
import BuyerHeader, { ShopAvatar } from '../toko/BuyerHeader'
import { formatOperationalHours } from '../cabang/operationalHours'

export default function MenuHeader({ branch }: Pick<CustomerMenu, 'branch'>) {
  const hours = formatOperationalHours(branch.open_time, branch.close_time)

  return (
    <BuyerHeader>
      <div className="flex min-w-0 items-start gap-3">
        <ShopAvatar name={branch.name} isLight />
        <div className="flex min-w-0 flex-col gap-1 text-[13px] leading-[1.5] text-[#e3e5ff]">
          <h1 className="text-xl leading-[1.25] font-bold break-words text-white">{branch.name}</h1>
          {branch.address && (
            <p className="flex items-start gap-2">
              <MapPin size={15} className="mt-0.5 shrink-0" />
              {branch.address}
            </p>
          )}
          {hours !== '-' && (
            <p className="flex items-center gap-2">
              <Clock size={15} className="shrink-0" />
              Buka {hours}
            </p>
          )}
        </div>
      </div>
    </BuyerHeader>
  )
}
