import { Undo2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { returnOrderDetailOptions, returnOrdersOptions, type ReturnOrderStatus } from '../../api/returnOrder'
import BranchFilter from '../../components/global/BranchFilter'
import DashboardLayout from '../../components/global/DashboardLayout'
import DetailMissingNotice from '../../components/global/DetailMissingNotice'
import EmptyState from '../../components/global/EmptyState'
import FilterDropdown, { type FilterDropdownOption } from '../../components/global/FilterDropdown'
import ListToolbar, { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import SegmentedChoice from '../../components/global/SegmentedChoice'
import { CreateReturn } from '../../components/return/CreateReturn'
import { ReturnDrawer } from '../../components/return/ReturnDrawer'
import { ReturnList } from '../../components/return/ReturnList'
import { useActiveBranch, useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useDetailView } from '../../hooks/useDetailParam'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'

type ReturnType = 'sales' | 'purchase'

const TYPES: { value: ReturnType; label: string }[] = [
  { value: 'sales', label: 'Penjualan (SO)' },
  { value: 'purchase', label: 'Pembelian (PO)' },
]

const STATUS_OPTIONS: FilterDropdownOption<ReturnOrderStatus>[] = [
  { value: 'open', label: 'Belum Selesai' },
  { value: 'done', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
]

/** Damaged goods that customers return; those of the branch's own purchases follow with the purchase orders */
export default function ReturnOrders() {
  const [type, setType] = useState<ReturnType>('sales')
  const [isCreating, setIsCreating] = useState(false)

  return (
    <DashboardLayout pageTitle="Return">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        <PageHeader
          title="Return"
          description="Barang rusak yang diganti atau uangnya dikembalikan."
          actionLabel={type === 'sales' ? 'Buat Return' : undefined}
          onAction={() => setIsCreating(true)}
        />
        <div className="w-full sm:max-w-sm">
          <SegmentedChoice label="Jenis return" options={TYPES} value={type} onChange={setType} />
        </div>
        {type === 'sales' ? (
          <SalesReturns isCreating={isCreating} onCloseCreate={() => setIsCreating(false)} />
        ) : (
          <EmptyState icon={<Undo2 size={24} />} title="Belum tersedia" description="Return pembelian ke supplier menyusul bersama fitur Purchase Order (PO)." />
        )}
      </div>
    </DashboardLayout>
  )
}

function SalesReturns({ isCreating, onCloseCreate }: { isCreating: boolean; onCloseCreate: () => void }) {
  const pageSize = usePageSize()
  const { branches, branchId } = useActiveBranch()
  const [page, setPage] = useBranchPage(branchId)
  const [status, setStatus] = useState<ReturnOrderStatus | null>(null)
  const [search, setSearch] = useState('')
  const { view: selected, setView: setSelected, isMissing, dismissMissing } = useDetailView(returnOrderDetailOptions)
  const debouncedSearch = useDebouncedValue(search.trim())

  const company_id = branchId ?? undefined
  const { data, isLoading, isError, more } = usePagedQuery(
    (page) => returnOrdersOptions({ status: status ?? undefined, search: debouncedSearch || undefined, company_id, page, limit: pageSize }),
    page,
  )
  const orders = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = orders.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  let message: ReactNode = null
  if (isLoading) {
    message = <p className="py-14 text-center text-sm text-[#6a7789]">Memuat return...</p>
  } else if (isError) {
    message = <p className="py-14 text-center text-sm text-[#d1293d]">Return gagal dimuat. Silakan coba lagi.</p>
  } else if (orders.length === 0) {
    message =
      debouncedSearch || status ? (
        <p className="py-14 text-center text-sm text-[#6a7789]">Tidak ada return yang cocok</p>
      ) : (
        <EmptyState icon={<Undo2 size={24} />} title="Belum ada return" description="Kalau ada barang rusak dari DO yang sudah diterima customer, tekan Buat Return." />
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
            placeholder="Cari nomor return, DO, SO, atau customer..."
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
      <ReturnList orders={orders} message={message} onView={setSelected} />
      <Pagination
        page={currentPage}
        totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
        onChange={setPage}
        rangeStart={rangeStart}
        rangeEnd={rangeStart === 0 ? 0 : rangeStart + orders.length - 1}
        totalItems={data?.meta.total ?? 0}
        itemLabel="return"
        more={more}
      />
      {selected && <ReturnDrawer key={selected.id} picked={selected} onClose={() => setSelected(null)} />}
      {isCreating && (
        <CreateReturn
          companyId={company_id}
          onClose={onCloseCreate}
          onCreated={(order) => {
            onCloseCreate()
            setSelected(order)
          }}
        />
      )}
    </>
  )
}
