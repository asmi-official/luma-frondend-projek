import type { SalesOrderStage } from '../../api/salesOrder'

/** deliveries = the delivery notes of all orders, instead of the orders */
export type SalesOrderTab = SalesOrderStage | 'deliveries'

const STAGES: { stage: SalesOrderTab; label: string }[] = [
  { stage: 'waiting', label: 'Baru' },
  { stage: 'confirmed', label: 'Belum Dibayar' },
  { stage: 'paid', label: 'Dikerjakan' },
  { stage: 'deliveries', label: 'DO & POD' },
  { stage: 'history', label: 'History' },
]

type SalesOrderTabsProps = { value: SalesOrderTab; counts: Partial<Record<SalesOrderTab, number>>; onChange: (stage: SalesOrderTab) => void }

/** A Sales Order moves from left to right; the counts are the orders the supplier still has to act on */
export function SalesOrderTabs({ value, counts, onChange }: SalesOrderTabsProps) {
  return (
    <div role="tablist" aria-label="Sales Order" className="flex w-full gap-4 overflow-x-auto border-b sm:gap-6 border-[#ebedf1]">
      {STAGES.map(({ stage, label }) => {
        const isActive = stage === value
        const count = counts[stage] ?? 0
        return (
          <button
            key={stage}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={(event) => {
              // Not all tabs fit on a phone
              event.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest' })
              onChange(stage)
            }}
            className={`flex flex-auto items-center justify-center gap-1.5 border-b-2 pb-2.5 text-[13px] font-semibold whitespace-nowrap sm:flex-none sm:px-1 sm:text-sm ${
              isActive ? 'border-[#4e5bd6] text-[#4e5bd6]' : 'border-transparent text-[#6a7789] hover:text-[#20242d]'
            }`}
          >
            {label}
            {count > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d1293d] px-1.5 text-xs text-white">{count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
