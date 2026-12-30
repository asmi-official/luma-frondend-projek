import type { ReactNode } from 'react'

/** What the supplier is asked for, large enough to check before it is sent */
export const ClaimedTotal = ({ amount, note }: { amount: ReactNode; note?: ReactNode }) => (
  <div className="flex w-full items-start justify-between gap-4 rounded-xl border border-[#ebedf1] px-4 py-3 text-sm font-semibold text-[#20242d]">
    <span>Ditagih</span>
    <span className="text-right">
      {amount}
      {note && <span className="block text-[13px] font-normal text-[#6a7789]">{note}</span>}
    </span>
  </div>
)
