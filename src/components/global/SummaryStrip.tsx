import { Fragment, type ReactNode } from 'react'

export type SummaryStripItem = {
  label: ReactNode
  value: ReactNode
  /** Small grey text next to the value */
  note?: ReactNode
  /** Shows the value in brand blue, for the headline figure */
  highlight?: boolean
}

/** Grey dot between two pieces of text in a summary line */
export function SummaryDot() {
  return <span className="size-[5px] shrink-0 rounded-full bg-[#d0d5dc]" />
}

/** White card with a few key figures side by side (stacked on phones), shown above a list */
export default function SummaryStrip({ items }: { items: SummaryStripItem[] }) {
  return (
    <div className="flex w-full flex-col items-stretch rounded-2xl border border-[#ebedf1] bg-white px-2 py-4 sm:flex-row sm:items-center">
      {items.map((item, i) => (
        <Fragment key={i}>
          {i > 0 && <div className="mx-4 my-3 h-px shrink-0 bg-[#ebedf1] sm:mx-0 sm:my-0 sm:h-10 sm:w-px" />}
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1 px-4">
            <div className="flex items-center gap-1 text-xs leading-[1.4] whitespace-nowrap text-[#6a7789]">{item.label}</div>
            <div className="flex items-end gap-2 leading-[1.4] whitespace-nowrap">
              <p className={`text-base font-semibold ${item.highlight ? 'text-[#4e5bd6]' : 'text-[#20242d]'}`}>{item.value}</p>
              {item.note && <div className="flex items-center gap-1 text-xs text-[#8f99a7]">{item.note}</div>}
            </div>
          </div>
        </Fragment>
      ))}
    </div>
  )
}
