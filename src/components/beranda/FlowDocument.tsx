import StatusPill from '../global/StatusPill'
import type { FlowStep } from './flows'

/** One sample document of a business flow, on the front page and beside the login form */
export default function FlowDocument({ step, isTall = false }: { step: FlowStep; isTall?: boolean }) {
  const { icon: Icon, menu, item, amount, status, tone } = step

  return (
    <div className={`flex flex-wrap items-end justify-between gap-x-3 gap-y-2 rounded-lg bg-white p-4 text-[#17213a] ${isTall ? 'lg:h-full lg:flex-col lg:items-start lg:justify-start lg:gap-y-4' : ''}`}>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-[#4752e3]">
          <Icon aria-hidden className="size-4 shrink-0" />
          {menu}
        </p>
        <p className="text-[13px] leading-[1.4] text-[#5a6577]">{item}</p>
        <p className="text-base leading-[1.3] font-semibold tabular-nums">{amount}</p>
      </div>
      <div className={isTall ? 'lg:mt-auto' : ''}>
        <StatusPill tone={tone}>{status}</StatusPill>
      </div>
    </div>
  )
}
