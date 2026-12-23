import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

export type ListItemCardField = {
  label: string
  value: ReactNode
}

type ListItemCardProps = {
  /** Record number / id, shown as the card's link */
  heading: string
  /** Status badge, top right */
  badge?: ReactNode
  /** Main line(s), e.g. a title or the items */
  children?: ReactNode
  /** Label/value pairs in a two-column grid under the main lines */
  fields?: ListItemCardField[]
  /** Opens the record's details; the whole card is the button */
  onView: () => void
  /** Screen-reader label for the button, e.g. "Lihat detail FB/2026/…" */
  viewLabel: string
}

/**
 * One row of a list page as a card, for phones and tablets where the table would scroll sideways.
 * Pair it with the table: `<div className="xl:hidden">cards</div>` and the table in `hidden xl:block`.
 */
export default function ListItemCard({ heading, badge, children, fields, onView, viewLabel }: ListItemCardProps) {
  return (
    <button
      type="button"
      onClick={onView}
      aria-label={viewLabel}
      className="flex w-full flex-col gap-3 rounded-xl border border-[#ebedf1] bg-white p-4 text-left transition-colors hover:border-[#c7cbe9] focus-visible:border-[#4e5bd6] focus-visible:outline-none"
    >
      <span className="flex w-full items-start justify-between gap-3">
        <span className="min-w-0 truncate pt-0.5 text-xs leading-[1.4] font-semibold text-[#4e5bd6]">{heading}</span>
        {badge && <span className="shrink-0">{badge}</span>}
      </span>

      {children && <span className="flex w-full min-w-0 flex-col gap-1">{children}</span>}

      {fields && fields.length > 0 && (
        <span className="grid w-full grid-cols-2 gap-x-4 gap-y-2.5 border-t border-[#f0f1f5] pt-3">
          {fields.map((field) => (
            <span key={field.label} className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[10px] leading-[1.4] text-[#8f99a7]">{field.label}</span>
              <span className="min-w-0 truncate text-xs leading-[1.4] font-medium text-[#20242d]">{field.value}</span>
            </span>
          ))}
        </span>
      )}

      <span className="flex w-full items-center justify-end gap-1 text-xs leading-[1.4] font-semibold text-[#4e5bd6]">
        Lihat Detail
        <ChevronRight size={14} />
      </span>
    </button>
  )
}
