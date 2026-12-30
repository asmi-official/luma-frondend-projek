import type { OrderState } from '../../api/customerOrderQueue'

const TABS: { state: OrderState; label: string }[] = [
  { state: 'open', label: 'Belum Dikirim' },
  { state: 'done', label: 'History' },
]

type OrderTabsProps = { value: OrderState; openCount: number; onChange: (state: OrderState) => void }

/** The orders still to be brought, with how many there are, and the ones already done */
export function OrderTabs({ value, openCount, onChange }: OrderTabsProps) {
  return (
    <div role="tablist" aria-label="Order Customer" className="flex w-full gap-6 border-b border-[#ebedf1]">
      {TABS.map(({ state, label }) => {
        const isActive = state === value
        return (
          <button
            key={state}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(state)}
            className={`-mb-px flex flex-1 items-center justify-center gap-2 border-b-2 px-1 pb-2.5 text-sm font-semibold sm:flex-none ${
              isActive ? 'border-[#4e5bd6] text-[#4e5bd6]' : 'border-transparent text-[#6a7789] hover:text-[#20242d]'
            }`}
          >
            {label}
            {state === 'open' && openCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d1293d] px-1.5 text-xs text-white">{openCount}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
