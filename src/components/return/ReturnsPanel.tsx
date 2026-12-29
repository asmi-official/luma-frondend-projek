import type { QueryKey, UseQueryOptions } from '@tanstack/react-query'
import { Undo2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { ReturnOrderQuery, ReturnOrderStatus } from '../../api/returnOrder'
import { useActiveBranch, useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useDetailView } from '../../hooks/useDetailParam'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'
import BranchFilter from '../global/BranchFilter'
import DetailMissingNotice from '../global/DetailMissingNotice'
import EmptyState from '../global/EmptyState'
import FilterDropdown, { type FilterDropdownOption } from '../global/FilterDropdown'
import ListToolbar, { ToolbarSearch } from '../global/ListToolbar'
import Pagination from '../global/Pagination'
import { ReturnList, type ReturnRow } from './ReturnList'

const STATUS_OPTIONS: FilterDropdownOption<ReturnOrderStatus>[] = [
  { value: 'proposed', label: 'Menunggu Persetujuan' },
  { value: 'revising', label: 'Minta Diubah' },
  { value: 'open', label: 'Resmi, Belum Selesai' },
  { value: 'done', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
]

type Page<T> = { data: T[]; meta: { page: number; limit: number; total: number; total_pages: number } }

type ReturnsPanelProps<T, K extends QueryKey, D extends QueryKey> = {
  listOptions: (query: ReturnOrderQuery) => UseQueryOptions<Page<T>, Error, Page<T>, K>
  detailOptions: (id: string) => Pick<UseQueryOptions<T, Error, T, D>, 'queryKey' | 'queryFn'>
  toRow: (item: T) => ReturnRow
  partyLabel: string
  searchPlaceholder: string
  emptyText: string
  renderDetail: (item: T, onClose: () => void) => ReactNode
  /** The form for a new one, while it is open */
  renderCreate: ((companyId: string | undefined, onCreated: (item: T) => void) => ReactNode) | null
}

/** One kind of return: its filters, its list, and the return that is open */
export function ReturnsPanel<T extends { id: string }, K extends QueryKey, D extends QueryKey>({
  listOptions,
  detailOptions,
  toRow,
  partyLabel,
  searchPlaceholder,
  emptyText,
  renderDetail,
  renderCreate,
}: ReturnsPanelProps<T, K, D>) {
  const pageSize = usePageSize()
  const { branches, branchId } = useActiveBranch()
  const [page, setPage] = useBranchPage(branchId)
  const [status, setStatus] = useState<ReturnOrderStatus | null>(null)
  const [search, setSearch] = useState('')
  const { view: selected, setView: setSelected, isMissing, dismissMissing } = useDetailView(detailOptions)
  const debouncedSearch = useDebouncedValue(search.trim())

  const company_id = branchId ?? undefined
  const { data, isLoading, isError, more } = usePagedQuery(
    (page) => listOptions({ status: status ?? undefined, search: debouncedSearch || undefined, company_id, page, limit: pageSize }),
    page,
  )
  const items = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = items.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  let message: ReactNode = null
  if (isLoading) {
    message = <p className="py-14 text-center text-sm text-[#6a7789]">Memuat return...</p>
  } else if (isError) {
    message = <p className="py-14 text-center text-sm text-[#d1293d]">Return gagal dimuat. Silakan coba lagi.</p>
  } else if (items.length === 0) {
    message =
      debouncedSearch || status ? (
        <p className="py-14 text-center text-sm text-[#6a7789]">Tidak ada return yang cocok</p>
      ) : (
        <EmptyState icon={<Undo2 size={24} />} title="Belum ada return" description={emptyText} />
      )
  }

  return (
    <>
      {isMissing && <DetailMissingNotice onClose={dismissMissing} />}
      <ListToolbar
        search={
          <ToolbarSearch
            value={search}
            onChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            placeholder={searchPlaceholder}
          />
        }
      >
        <FilterDropdown
          allLabel="Semua Status"
          icon="circle-dot"
          options={STATUS_OPTIONS}
          value={status}
          onChange={(value) => {
            setStatus(value)
            setPage(1)
          }}
        />
        {branches.length > 1 && <BranchFilter />}
      </ListToolbar>
      <ReturnList rows={items.map(toRow)} partyLabel={partyLabel} message={message} onView={(id) => setSelected(items.find((item) => item.id === id) ?? null)} />
      <Pagination
        page={currentPage}
        totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
        onChange={setPage}
        rangeStart={rangeStart}
        rangeEnd={rangeStart === 0 ? 0 : rangeStart + items.length - 1}
        totalItems={data?.meta.total ?? 0}
        itemLabel="return"
        more={more}
      />
      {selected && renderDetail(selected, () => setSelected(null))}
      {renderCreate?.(company_id, setSelected)}
    </>
  )
}
