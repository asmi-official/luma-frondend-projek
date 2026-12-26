import { useState } from 'react'
import { activitiesOptions } from '../../../api/dashboard'
import type { BranchActivity } from '../../../api/cabang'
import { useDebouncedValue } from '../../../hooks/useDebouncedValue'
import { useIsMobile } from '../../../hooks/useIsMobile'
import { usePagedQuery } from '../../../hooks/usePagedQuery'
import { usePageSize } from '../../../hooks/usePageSize'
import { formatRupiahWithPrefix } from '../../../utils/currency'
import { formatLastUpdated } from '../../../utils/relativeTime'
import DialogPanel from '../../global/DialogPanel'
import FilterDropdown from '../../global/FilterDropdown'
import { ToolbarSearch } from '../../global/ListToolbar'
import Pagination from '../../global/Pagination'
import { ACTIVITY_STYLES } from './activityStyles'

type ActivityType = BranchActivity['type']

const TYPE_OPTIONS = (Object.keys(ACTIVITY_STYLES) as ActivityType[]).map((type) => ({ value: type, label: ACTIVITY_STYLES[type].label }))

/** "Semua Aktivitas": paid sales, expenses and incoming stock, searchable and paged */
export function ActivitiesModal({ onClose, branchId }: { onClose: () => void; branchId: string | null }) {
  const isMobile = useIsMobile()
  const pageSize = usePageSize()
  const [search, setSearch] = useState('')
  const [type, setType] = useState<ActivityType | null>(null)
  const [page, setPage] = useState(1)

  const keyword = useDebouncedValue(search.trim())
  const { data, isLoading, isError, more } = usePagedQuery(
    (page) => activitiesOptions({ branchId, search: keyword || undefined, type: type ?? undefined, page, limit: pageSize }),
    page,
  )
  const activities = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = activities.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  const pagination = (
    <Pagination
      page={currentPage}
      totalPages={data?.meta.total_pages ?? 1}
      onChange={setPage}
      rangeStart={rangeStart}
      rangeEnd={rangeStart + activities.length - (activities.length ? 1 : 0)}
      totalItems={data?.meta.total ?? 0}
      itemLabel="aktivitas"
      more={more}
    />
  )

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={640}
      title="Semua Aktivitas"
      subtitle="Transaksi lunas, pengeluaran, dan stok masuk"
      toolbar={
        <div className="flex items-stretch gap-2.5">
          <ToolbarSearch
            size="compact"
            value={search}
            onChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            placeholder="Cari nomor atau nama barang..."
          />
          <FilterDropdown
            allLabel="Semua"
            options={TYPE_OPTIONS}
            value={type}
            onChange={(value) => {
              setType(value)
              setPage(1)
            }}
          />
        </div>
      }
      footer={isMobile ? null : pagination}
    >
      <ul className="flex flex-col px-4 sm:px-6 pb-2">
        {activities.length === 0 && (
          <li className="py-12 text-center text-sm text-[#8f99a7]">
            {isLoading ? 'Memuat...' : isError ? 'Aktivitas gagal dimuat. Coba buka lagi.' : 'Tidak ada aktivitas ditemukan'}
          </li>
        )}
        {activities.map((activity) => {
          const { icon: Icon, className } = ACTIVITY_STYLES[activity.type]
          return (
            <li key={activity.id} className="flex items-center gap-3 border-b border-[#f5f6f8] py-4 last:border-b-0">
              <span className={`flex size-[38px] shrink-0 items-center justify-center rounded-lg ${className}`}>
                <Icon size={18} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="truncate text-[13.5px] leading-[16.9px] font-semibold text-[#20242d]">{activity.title}</p>
                <p className="truncate pt-0.5 text-xs leading-[15px] text-[#8f99a7]">{[activity.detail, activity.user_name].filter(Boolean).join(' · ')}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {activity.amount !== null && (
                  <p className={`text-[13px] leading-[19.5px] font-semibold ${activity.type === 'sale' ? 'text-[#19875a]' : 'text-[#a72131]'}`}>
                    {activity.type === 'sale' ? '+' : '−'}
                    {formatRupiahWithPrefix(activity.amount)}
                  </p>
                )}
                <p className="text-[11px] leading-[16.5px] text-[#b0b7c1]">{formatLastUpdated(activity.created_at)}</p>
              </div>
            </li>
          )
        })}
      </ul>
      {/* Inside the scrolling part, where it can tell that the end is reached */}
      {isMobile && <div className="px-4 pb-4">{pagination}</div>}
    </DialogPanel>
  )
}
