import type { ReactNode } from 'react'

type AccentSummaryCardProps = {
  label: string
  value: string
  /** Small text shown next to the value, e.g. "Produk" */
  unit?: string
  /** Line under the value: plain text, or e.g. a trend ("▲ 9,3% vs 7 hari lalu") */
  description: ReactNode
  /** Colour of the card's left accent border */
  accentColor: string
  /** Icon tile next to the label; leave out for a text-only card */
  icon?: ReactNode
  /** Background of the icon tile */
  iconBg?: string
}

export default function AccentSummaryCard({
  label,
  value,
  unit,
  description,
  accentColor,
  iconBg,
  icon,
}: AccentSummaryCardProps) {
  // Two cards share a phone's width, so tens of millions need smaller digits to stay whole
  const valueSize = value.length > 12 ? 'text-[15px]' : 'text-lg'

  return (
    <div
      className="flex min-w-0 flex-1 flex-col gap-2 rounded-xl border-l-4 bg-white p-3 sm:gap-3 sm:p-4"
      style={{ borderLeftColor: accentColor }}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <p className="min-w-0 truncate text-xs leading-[1.4] font-medium text-[#6a7789] sm:text-sm" title={label}>{label}</p>
        {icon && (
          <span
            className="flex size-7 shrink-0 items-center justify-center rounded-lg sm:size-8"
            style={{ backgroundColor: iconBg }}
          >
            {icon}
          </span>
        )}
      </div>

      <div className="flex w-full flex-col gap-1">
        <p className="flex items-baseline gap-1.5 whitespace-nowrap">
          <span className={`truncate ${valueSize} leading-[1.2] font-semibold text-[#20242d] sm:text-2xl`}>{value}</span>
          {unit && <span className="text-xs leading-[1.4] font-medium text-[#8f99a7] sm:text-sm">{unit}</span>}
        </p>
        <div className="text-[11px] leading-[1.4] text-[#8f99a7] sm:text-xs sm:whitespace-nowrap">{description}</div>
      </div>
    </div>
  )
}
