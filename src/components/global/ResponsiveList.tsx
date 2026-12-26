import type { ReactNode } from 'react'

type ResponsiveListProps = {
  /** Loading, error or empty state; replaces the cards and shows under the table header */
  message?: ReactNode
  /** One card per record, for phones and tablets */
  cards: ReactNode
  /** The table (header and rows), for wide screens */
  children: ReactNode
}

/** A list page's records: cards on phones and tablets, a table from xl where all columns have room */
export default function ResponsiveList({ message, cards, children }: ResponsiveListProps) {
  return (
    <>
      {!message && <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">{cards}</div>}

      <div
        className={`w-full overflow-x-auto rounded-xl border border-[#ebedf1] bg-white ${message ? '' : 'hidden xl:block'}`}
      >
        <div className="hidden xl:block">{children}</div>
        {message}
      </div>
    </>
  )
}
