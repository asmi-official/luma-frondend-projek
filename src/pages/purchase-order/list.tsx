import { ShoppingBag } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { purchaseOrderDetailOptions, purchaseOrdersOptions, type PurchaseOrderStage, type PurchaseOrderStatus } from '../../api/purchaseOrder'
import BranchFilter from '../../components/global/BranchFilter'
import DashboardLayout from '../../components/global/DashboardLayout'
import DetailMissingNotice from '../../components/global/DetailMissingNotice'
import EmptyState from '../../components/global/EmptyState'
import FilterDropdown, { type FilterDropdownOption } from '../../components/global/FilterDropdown'
import ListToolbar, { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import SegmentedChoice from '../../components/global/SegmentedChoice'
import { CreatePurchaseOrder } from '../../components/purchase-order/CreatePurchaseOrder'
import { PurchaseOrderDrawer } from '../../components/purchase-order/PurchaseOrderDrawer'
import { PurchaseOrderList } from '../../components/purchase-order/PurchaseOrderList'
import type { NewPurchaseOrder } from '../../components/purchase-order/purchaseOrderForm'
import { useActiveBranch, useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useDetailView } from '../../hooks/useDetailParam'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'

const STAGES: { value: PurchaseOrderStage; label: string }[] = [
  { value: 'running', label: 'Berjalan' },
  { value: 'history', label: 'History' },
]

const STATUS_OPTIONS: Record<PurchaseOrderStage, FilterDropdownOption<PurchaseOrderStatus>[]> = {
  running: [
    { value: 'ordered', label: 'Belum Datang' },
    { value: 'partial', label: 'Datang Sebagian' },
    { value: 'received', label: 'Barang Lengkap' },
  ],
  history: [
    { value: 'received', label: 'Selesai' },
    { value: 'cancelled', label: 'Dibatalkan' },
  ],
}

const EMPTY_TEXT: Record<PurchaseOrderStage, { title: string; description: string }> = {
  running: { title: 'Tidak ada PO yang berjalan', description: 'Tekan Buat PO untuk memesan bahan. PDF-nya langsung dikirim ke WhatsApp supplier.' },
  history: { title: 'Belum ada history', description: 'PO yang barangnya lengkap dan sudah lunas, atau dibatalkan, tersimpan di sini.' },
}

/** Orders to suppliers, until the goods are in and paid */
export default function PurchaseOrders() {
  const pageSize = usePageSize()
  const { branches, branchId } = useActiveBranch()
  const [page, setPage] = useBranchPage(branchId)
  const [stage, setStage] = useState<PurchaseOrderStage>('running')
  const [status, setStatus] = useState<PurchaseOrderStatus | null>(null)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const { state } = useLocation() as { state: NewPurchaseOrder | null }
  const [isCreating, setIsCreating] = useState(Boolean(state?.lines))
  const { view: selected, setView: setSelected, isMissing, dismissMissing } = useDetailView(purchaseOrderDetailOptions)
  const debouncedSearch = useDebouncedValue(search.trim())

  const { data, isLoading, isError, more } = usePagedQuery(
    (page) => purchaseOrdersOptions({ stage, status: status ?? undefined, search: debouncedSearch || undefined, company_id: branchId ?? undefined, page, limit: pageSize }),
    page,
  )
  const orders = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = orders.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  const closeForm = () => {
    setIsCreating(false)
    // Else reloading the page opens the form again
    if (state) navigate('.', { replace: true, state: null })
  }

  const changeStage = (next: PurchaseOrderStage) => {
    setStage(next)
    setStatus(null)
    setPage(1)
  }

  let message: ReactNode = null
  if (isLoading) {
    message = <p className="py-14 text-center text-sm text-[#6a7789]">Memuat PO...</p>
  } else if (isError) {
    message = <p className="py-14 text-center text-sm text-[#d1293d]">PO gagal dimuat. Silakan coba lagi.</p>
  } else if (orders.length === 0) {
    message =
      debouncedSearch || status ? (
        <p className="py-14 text-center text-sm text-[#6a7789]">Tidak ada PO yang cocok</p>
      ) : (
        <EmptyState icon={<ShoppingBag size={24} />} {...EMPTY_TEXT[stage]} />
      )
  }

  return (
    <DashboardLayout pageTitle="Purchase Order">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        <PageHeader title="Purchase Order" description="Pesan bahan ke supplier sampai barangnya masuk stok." actionLabel="Buat PO" onAction={() => setIsCreating(true)} />
        {isMissing && <DetailMissingNotice onClose={dismissMissing} />}
        <div className="w-full sm:max-w-sm">
          <SegmentedChoice label="Tahap PO" options={STAGES} value={stage} onChange={changeStage} />
        </div>
        <ListToolbar
          search={
            <ToolbarSearch
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari nomor PO, supplier, atau barang..."
            />
          }
        >
          <FilterDropdown
            allLabel="Semua Status"
            icon="circle-dot"
            options={STATUS_OPTIONS[stage]}
            value={status}
            onChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
          />
          {branches.length > 1 && <BranchFilter />}
        </ListToolbar>
        <PurchaseOrderList orders={orders} message={message} onView={setSelected} />
        <Pagination
          page={currentPage}
          totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
          onChange={setPage}
          rangeStart={rangeStart}
          rangeEnd={rangeStart === 0 ? 0 : rangeStart + orders.length - 1}
          totalItems={data?.meta.total ?? 0}
          itemLabel="PO"
          more={more}
        />
      </div>

      {selected && <PurchaseOrderDrawer key={selected.id} picked={selected} onClose={() => setSelected(null)} />}
      {isCreating && (
        <CreatePurchaseOrder
          branches={branches}
          activeBranchId={branchId}
          initialLines={state?.lines}
          onClose={closeForm}
          onCreated={(order) => {
            closeForm()
            changeStage('running')
            setSelected(order)
          }}
        />
      )}
    </DashboardLayout>
  )
}
