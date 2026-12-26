import { Clock, MapPin } from 'lucide-react'
import type { CustomerMenu } from '../../api/customerMenu'
import { formatOperationalHours } from '../cabang/operationalHours'

export default function MenuHeader({ branch }: Pick<CustomerMenu, 'branch'>) {
  const hours = formatOperationalHours(branch.open_time, branch.close_time)

  return (
    <header className="bg-[#4e5bd6] text-white">
      <div className="mx-auto flex w-full max-w-[960px] flex-col gap-2 px-4 pt-7 pb-6 sm:px-6">
        <h1 className="text-2xl leading-[1.25] font-bold break-words">{branch.name}</h1>
        {branch.address && (
          <p className="flex items-start gap-2 text-[13px] leading-[1.5] text-[#e3e5ff]">
            <MapPin size={15} className="mt-0.5 shrink-0" />
            {branch.address}
          </p>
        )}
        {hours !== '-' && (
          <p className="flex items-center gap-2 text-[13px] text-[#e3e5ff]">
            <Clock size={15} className="shrink-0" />
            Buka {hours}
          </p>
        )}
      </div>
    </header>
  )
}
