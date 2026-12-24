import { useMemo, useState } from 'react'
import { DUMMY_ACTIVITIES } from '../../../pages/dashboard/dummyDetails'
import type { ActivityKind } from '../../../pages/dashboard/types'
import { formatRupiah } from '../../../utils/currency'
import DialogPanel from '../../global/DialogPanel'
import FilterDropdown from '../../global/FilterDropdown'
import { ToolbarSearch } from '../../global/ListToolbar'
import Pagination from '../../global/Pagination'
import { ACTIVITY_STYLES } from './activityStyles'
import { useIsMobile } from '../../../hooks/useIsMobile'
import { usePageSize } from '../../../hooks/usePageSize'


const KIND_OPTIONS = (Object.keys(ACTIVITY_STYLES) as ActivityKind[]).map((kind) => ({
  value: kind,
  label: ACTIVITY_STYLES[kind].label,
}))

/** "Semua Aktivitas" — transactions, expenses, stock updates and promos, searchable and paged */
export function ActivitiesModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pageSize = usePageSize()
  const [search, setSearch] = useState('')
  const [kind, setKind] = useState<ActivityKind | null>(null)
  const [page, setPage] = useState(1)

  const rows = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    return DUMMY_ACTIVITIES.filter(
      (activity) =>
        (!kind || activity.kind === kind) &&
        (!keyword || `${activity.title} ${activity.description}`.toLowerCase().includes(keyword)),
    )
  }, [search, kind])

  const isMobile = useIsMobile()
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = rows.slice(isMobile ? 0 : (currentPage - 1) * pageSize, currentPage * pageSize)

  const pagination = (
    <Pagination
      page={currentPage}
      totalPages={totalPages}
      onChange={setPage}
      rangeStart={rows.length ? (currentPage - 1) * pageSize + 1 : 0}
      rangeEnd={Math.min(currentPage * pageSize, rows.length)}
      totalItems={rows.length}
      itemLabel="aktivitas"
    />
  )

  return (
    <DialogPanel
      open={open}
      onClose={onClose}
      width={640}
      title="Semua Aktivitas"
      subtitle="Riwayat semua transaksi, pengeluaran, dan pembaruan stok"
      toolbar={
        <div className="flex items-stretch gap-2.5">
          <ToolbarSearch
            size="compact"
            value={search}
            onChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            placeholder="Cari aktivitas..."
          />
          <FilterDropdown
            allLabel="Semua"
            options={KIND_OPTIONS}
            value={kind}
            onChange={(value) => {
              setKind(value)
              setPage(1)
            }}
          />
        </div>
      }
      footer={isMobile ? null : pagination}
    >
      <ul className="flex flex-col px-4 sm:px-6 pb-2">
        {pageRows.length === 0 && <li className="py-12 text-center text-sm text-[#8f99a7]">Tidak ada aktivitas ditemukan</li>}
        {pageRows.map((activity, i) => {
          const { icon: Icon, className } = ACTIVITY_STYLES[activity.kind]
          return (
            <li key={`${activity.title}-${i}`} className="flex items-center gap-3 border-b border-[#f5f6f8] py-4 last:border-b-0">
              <span className={`flex size-[38px] shrink-0 items-center justify-center rounded-lg ${className}`}>
                <Icon size={18} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="truncate text-[13.5px] leading-[16.9px] font-semibold text-[#20242d]">{activity.title}</p>
                <p className="truncate pt-0.5 text-xs leading-[15px] text-[#8f99a7]">{activity.description}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {activity.amount !== undefined && (
                  <p className={`text-[13px] leading-[19.5px] font-semibold ${activity.amount >= 0 ? 'text-[#19875a]' : 'text-[#a72131]'}`}>
                    {activity.amount >= 0 ? '+' : '-'}Rp{formatRupiah(Math.abs(activity.amount))}
                  </p>
                )}
                <p className="text-[11px] leading-[16.5px] text-[#b0b7c1]">{activity.timeAgo}</p>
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
