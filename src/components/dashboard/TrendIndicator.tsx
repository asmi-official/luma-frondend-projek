import { ChevronDown, ChevronUp } from 'lucide-react'

/** "▲ 9,3%" in green or "▼ 2,3%" in red; "Baru" when there is nothing to compare with */
export function TrendIndicator({ changePercent }: { changePercent: number | null }) {
  if (changePercent === null) return <span className="text-xs leading-[18px] font-medium text-[#8f99a7]">Baru</span>
  const isUp = changePercent >= 0
  const Icon = isUp ? ChevronUp : ChevronDown
  const text = `${Math.abs(changePercent).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs leading-[18px] font-semibold ${isUp ? 'text-[#19875a]' : 'text-[#d1293d]'}`}
      aria-label={`${isUp ? 'Naik' : 'Turun'} ${text}`}
    >
      <Icon size={16} strokeWidth={2.5} />
      {text}
    </span>
  )
}
