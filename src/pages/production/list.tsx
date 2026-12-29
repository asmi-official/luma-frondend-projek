import { Factory } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { productionDetailOptions, productionsOptions, type ProductionStatus } from '../../api/production'
import BranchFilter from '../../components/global/BranchFilter'
import DashboardLayout from '../../components/global/DashboardLayout'
import DetailMissingNotice from '../../components/global/DetailMissingNotice'
import EmptyState from '../../components/global/EmptyState'
import FilterDropdown, { type FilterDropdownOption } from '../../components/global/FilterDropdown'
import ListToolbar, { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import { CreateProduction } from '../../components/production/CreateProduction'
import { ProductionDrawer } from '../../components/production/ProductionDrawer'
import { ProductionList } from '../../components/production/ProductionList'
import { useActiveBranch, useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useDetailView } from '../../hooks/useDetailParam'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'

const STATUS_OPTIONS: FilterDropdownOption<ProductionStatus>[] = [
  { value: 'running', label: 'Dikerjakan' },
  { value: 'done', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
]

/** Materials made into products, before they are sold or sent */
export default function Productions() {
  const pageSize = usePageSize()
  const { branches, branchId } = useActiveBranch()
  const [page, setPage] = useBranchPage(branchId)
  const [status, setStatus] = useState<ProductionStatus | null>(null)
  const [search, setSearch] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const { view: selected, setView: setSelected, isMissing, dismissMissing } = useDetailView(productionDetailOptions)
  const debouncedSearch = useDebouncedValue(search.trim())

  const { data, isLoading, isError, more } = usePagedQuery(
    (page) => productionsOptions({ status: status ?? undefined, search: debouncedSearch || undefined, company_id: branchId ?? undefined, page, limit: pageSize }),
    page,
  )
  const productions = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = productions.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  let message: ReactNode = null
  if (isLoading) {
    message = <p className="py-14 text-center text-sm text-[#6a7789]">Memuat produksi...</p>
  } else if (isError) {
    message = <p className="py-14 text-center text-sm text-[#d1293d]">Produksi gagal dimuat. Silakan coba lagi.</p>
  } else if (productions.length === 0) {
    message =
      debouncedSearch || status ? (
        <p className="py-14 text-center text-sm text-[#6a7789]">Tidak ada produksi yang cocok</p>
      ) : (
        <EmptyState icon={<Factory size={24} />} title="Belum ada produksi" description="Tekan Buat Produksi untuk mengolah bahan di Inventory menjadi stok produk." />
      )
  }

  return (
    <DashboardLayout pageTitle="Produksi">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        <PageHeader title="Produksi" description="Olah bahan jadi produk siap kirim." actionLabel="Buat Produksi" onAction={() => setIsCreating(true)} />
        {isMissing && <DetailMissingNotice onClose={dismissMissing} />}
        <ListToolbar
          search={
            <ToolbarSearch
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari nomor, produk, atau nama..."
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
        <ProductionList productions={productions} message={message} onView={setSelected} />
        <Pagination
          page={currentPage}
          totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
          onChange={setPage}
          rangeStart={rangeStart}
          rangeEnd={rangeStart === 0 ? 0 : rangeStart + productions.length - 1}
          totalItems={data?.meta.total ?? 0}
          itemLabel="produksi"
          more={more}
        />
      </div>

      {selected && <ProductionDrawer key={selected.id} picked={selected} onClose={() => setSelected(null)} />}
      {isCreating && (
        <CreateProduction
          onClose={() => setIsCreating(false)}
          onCreated={(production) => {
            setIsCreating(false)
            setSelected(production)
          }}
        />
      )}
    </DashboardLayout>
  )
}
