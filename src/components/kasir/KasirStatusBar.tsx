import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { formatRupiahWithPrefix } from '../../utils/currency'

type KasirStatusBarProps = {
  /** Today's sales total in rupiah */
  todayTotal: number
  todayCount: number
}

/** Bottom strip of the catalog: today's sales, transaction count, average, and connection status */
export function KasirStatusBar({ todayTotal, todayCount }: KasirStatusBarProps) {
  const isOnline = useOnlineStatus()
  const average = todayCount > 0 ? Math.round(todayTotal / todayCount) : 0

  return (
    <div className="flex shrink-0 items-center gap-6 border-t border-[#f0f1f5] bg-white px-7 py-3 text-xs leading-[18px] whitespace-nowrap">
      <div className="flex items-center gap-2">
        <span className="size-2 rounded-full bg-[#1fa971]" />
        <span className="text-[#8f99a7]">Transaksi hari ini:</span>
        <span className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(todayTotal)}</span>
      </div>
      <span className="h-4 w-px bg-[#eceef0]" />
      <p className="text-[#8f99a7]">
        <span className="font-semibold text-[#20242d]">{todayCount}</span> transaksi
      </p>
      <span className="h-4 w-px bg-[#eceef0]" />
      <p className="text-[#8f99a7]">
        Rata-rata: <span className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(average)}</span>
      </p>
      <div className={`ml-auto flex items-center gap-1.5 font-medium ${isOnline ? 'text-[#1fa971]' : 'text-[#d1293d]'}`}>
        <span className={`size-1.5 rounded-full opacity-80 ${isOnline ? 'bg-[#1fa971]' : 'bg-[#d1293d]'}`} />
        {isOnline ? 'Online' : 'Offline'}
      </div>
    </div>
  )
}
