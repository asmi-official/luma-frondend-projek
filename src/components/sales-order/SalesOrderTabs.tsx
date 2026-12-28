import type { SalesOrderStatus } from '../../api/salesOrder'
import { ORDER_STATUS } from '../toko/orderStatus'

const STATUSES: SalesOrderStatus[] = ['waiting', 'confirmed', 'rejected']

type SalesOrderTabsProps = { value: SalesOrderStatus; waitingCount: number; onChange: (status: SalesOrderStatus) => void }

/** Sales Orders by the supplier's answer, with how many still wait for one */
export function SalesOrderTabs({ value, waitingCount, onChange }: SalesOrderTabsProps) {
  return (
    <div role="tablist" aria-label="Sales Order" className="flex w-full gap-6 border-b border-[#ebedf1]">
      {STATUSES.map((status) => {
        const isActive = status === value
        return (
          <button
            key={status}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(status)}
            className={`-mb-px flex flex-1 items-center justify-center gap-2 border-b-2 px-1 pb-2.5 text-sm font-semibold sm:flex-none ${
              isActive ? 'border-[#4e5bd6] text-[#4e5bd6]' : 'border-transparent text-[#6a7789] hover:text-[#20242d]'
            }`}
          >
            {ORDER_STATUS[status].label}
            {status === 'waiting' && waitingCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d1293d] px-1.5 text-xs text-white">{waitingCount}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
