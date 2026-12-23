import type { ReactNode } from 'react'

export type RecordCardField = {
  label: string
  value: ReactNode
  /** Takes the full width instead of half */
  isWide?: boolean
}

type RecordCardProps = {
  title: string
  subtitle?: ReactNode
  /** Avatar or icon before the title */
  leading?: ReactNode
  /** Status badge(s) under the title */
  badges?: ReactNode
  fields: RecordCardField[]
  /** Row actions, top right */
  menu?: ReactNode
  /** Opens the details when the card is tapped; leave out when the record has no detail view */
  onView?: () => void
}

/** One table row as a card with its actions, for phones and tablets where the table would scroll sideways */
export default function RecordCard({ title, subtitle, leading, badges, fields, menu, onView }: RecordCardProps) {
  const content = (
    <>
      <span className={`flex w-full min-w-0 items-start gap-3 ${menu ? 'pr-9' : ''}`}>
        {leading}
        <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <span className="line-clamp-2 max-w-full text-sm font-semibold break-words text-[#20242d]">{title}</span>
          {subtitle && <span className="max-w-full truncate text-xs text-[#8f99a7]">{subtitle}</span>}
          {badges && <span className="mt-1 flex flex-wrap items-center gap-1.5">{badges}</span>}
        </span>
      </span>

      <span className="grid w-full grid-cols-2 gap-x-4 gap-y-2.5 border-t border-[#f0f1f5] pt-3 text-xs">
        {fields.map((field) => (
          <span key={field.label} className={`flex min-w-0 flex-col gap-0.5 ${field.isWide ? 'col-span-2' : ''}`}>
            <span className="text-[#8f99a7]">{field.label}</span>
            <span className="font-medium break-words text-[#20242d]">{field.value}</span>
          </span>
        ))}
      </span>
    </>
  )
  const contentClass = 'flex w-full min-w-0 flex-col gap-3 p-4 text-left leading-[1.4]'

  return (
    <div className="relative flex w-full min-w-0 rounded-xl border border-[#ebedf1] bg-white">
      {onView ? (
        <button type="button" onClick={onView} aria-label={`Lihat detail ${title}`} className={contentClass}>
          {content}
        </button>
      ) : (
        <div className={contentClass}>{content}</div>
      )}
      {menu && <div className="absolute top-3.5 right-3">{menu}</div>}
    </div>
  )
}
