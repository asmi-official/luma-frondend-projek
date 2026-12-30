import { Truck } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { deliveriesOptions, type DeliveryRow, type DeliveryStage } from '../../api/deliveryOrder'
import { useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'
import EmptyState from '../global/EmptyState'
import ListToolbar, { ToolbarSearch } from '../global/ListToolbar'
import Pagination from '../global/Pagination'
import SegmentedChoice from '../global/SegmentedChoice'
import { DeliveryList } from './DeliveryList'

const STAGES: { value: DeliveryStage; label: string }[] = [
  { value: 'running', label: 'Menunggu POD' },
  { value: 'received', label: 'Sudah POD' },
  { value: 'cancelled', label: 'Dibatalkan' },
]

const EMPTY_TEXT: Record<DeliveryStage, string> = {
  running: 'DO yang belum diterima customer muncul di sini. Buat DO dari tab Dikerjakan.',
  received: 'DO yang bukti terimanya sudah ada akan tersimpan di sini.',
  cancelled: 'DO yang dibatalkan akan tersimpan di sini.',
}

type DeliveriesPanelProps = { branchId: string | null; branchFilter: ReactNode; onView: (delivery: DeliveryRow) => void }

/** The deliveries of all Sales Orders, the longest on the way first */
export function DeliveriesPanel({ branchId, branchFilter, onView }: DeliveriesPanelProps) {
  const pageSize = usePageSize()
  const [page, setPage] = useBranchPage(branchId)
  const [status, setStatus] = useState<DeliveryStage>('running')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search.trim())
  const { data, isLoading, isError, more } = usePagedQuery(
    (page) => deliveriesOptions({ status, search: debouncedSearch || undefined, company_id: branchId ?? undefined, page, limit: pageSize }),
    page,
  )
  const deliveries = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = deliveries.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  let message: ReactNode = null
  if (isLoading) message = <p className="py-14 text-center text-sm text-[#6a7789]">Memuat DO...</p>
  else if (isError) message = <p className="py-14 text-center text-sm text-[#d1293d]">DO gagal dimuat. Silakan coba lagi.</p>
  else if (deliveries.length === 0) {
    message = debouncedSearch ? <p className="py-14 text-center text-sm text-[#6a7789]">Tidak ada DO yang cocok</p> : <EmptyState icon={<Truck size={24} />} title="Belum ada DO" description={EMPTY_TEXT[status]} />
  }

  return (
    <>
      <div className="w-full sm:max-w-sm">
        <SegmentedChoice
          label="Status DO"
          options={STAGES}
          value={status}
          onChange={(next) => {
            setStatus(next)
            setPage(1)
          }}
        />
      </div>
      <ListToolbar
        search={
          <ToolbarSearch
            value={search}
            onChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            placeholder="Cari nomor DO, nomor SO, atau customer..."
          />
        }
      >
        {branchFilter}
      </ListToolbar>
      <DeliveryList deliveries={deliveries} message={message} onView={onView} />
      <Pagination
        page={currentPage}
        totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
        onChange={setPage}
        rangeStart={rangeStart}
        rangeEnd={rangeStart === 0 ? 0 : rangeStart + deliveries.length - 1}
        totalItems={data?.meta.total ?? 0}
        itemLabel="DO"
        more={more}
      />
    </>
  )
}
