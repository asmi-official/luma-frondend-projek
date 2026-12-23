import PageHeader from '../../components/global/PageHeader'
import ListToolbar, { ToolbarSearch, ToolbarExportButton } from '../../components/global/ListToolbar'
import { Eye, Pencil } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import { useCabangs } from '../../api/cabang'
import { isAxiosError } from 'axios'
import {
  getInventories,
  useInventories,
  type Inventory,
  type InventoryListQuery,
  type StatusDocument,
} from '../../api/inventory'
import AccentSummaryCard from '../../components/global/AccentSummaryCard'
import DashboardLayout from '../../components/global/DashboardLayout'
import type { ActionMenuItem } from '../../components/global/ActionMenu'
import ExportDateRangeModal, { type ExportDateRange } from '../../components/global/ExportDateRangeModal'
import FilterDropdown, { type FilterDropdownOption } from '../../components/global/FilterDropdown'
import Pagination from '../../components/global/Pagination'
import ResponsiveList from '../../components/global/ResponsiveList'
import { SuccessToast } from '../../components/global/SuccessToast'
import BatchFormDrawer, { type BatchFormTarget } from '../../components/inventory/BatchFormDrawer'
import BatchList from '../../components/inventory/BatchList'
import InventoryAdjustmentDrawer, {
  type AdjustmentDrawerTarget,
} from '../../components/inventory/InventoryAdjustmentDrawer'
import InventoryDetailDrawer from '../../components/inventory/InventoryDetailDrawer'
import InventoryCard from '../../components/inventory/InventoryCard'
import InventoryTableRow from '../../components/inventory/InventoryTableRow'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import { downloadCsv } from '../../utils/csv'
import { formatAdjustedQuantity, STATUS_DOCUMENTS, STOCK_ADJUSTMENT_TYPES } from './types'

const PAGE_SIZE = 10
/** The API caps `limit` at 100 */
const EXPORT_PAGE_SIZE = 100

/** First field message, else the general message, from a failed API call */
function getApiErrorMessage(error: unknown) {
  if (!isAxiosError(error)) return 'Export gagal. Silakan coba lagi.'
  const data = error.response?.data as { message?: string; errors?: { message: string }[] } | undefined
  return data?.errors?.[0]?.message ?? data?.message ?? 'Export gagal. Silakan coba lagi.'
}

const STATUS_OPTIONS: FilterDropdownOption<StatusDocument>[] = STATUS_DOCUMENTS.map((value) => ({
  value,
  label: value,
}))
const TYPE_OPTIONS: FilterDropdownOption<string>[] = Object.values(STOCK_ADJUSTMENT_TYPES).map((value) => ({
  value,
  label: value,
}))

type InventoryTab = 'batches' | 'adjustments'

const TAB_OPTIONS: { value: InventoryTab; label: string }[] = [
  { value: 'batches', label: 'Stok Masuk' },
  { value: 'adjustments', label: 'Penyesuaian Stok' },
]

export default function InventoryList() {
  const [tab, setTab] = useState<InventoryTab>('batches')
  const [batchTarget, setBatchTarget] = useState<BatchFormTarget | null>(null)
  const [search, setSearch] = useState('')
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [adjustmentType, setAdjustmentType] = useState<string | null>(null)
  const [status, setStatus] = useState<StatusDocument | null>(null)
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [adjustmentTarget, setAdjustmentTarget] = useState<AdjustmentDrawerTarget | null>(null)
  const [toast, setToast] = useState<{ message: string; description: string } | null>(null)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const closeToast = useCallback(() => setToast(null), [])
  const debouncedSearch = useDebouncedValue(search.trim())

  const { data: cabangsData } = useCabangs({ sort: 'company_name', order: 'asc', limit: 100 })
  const companyOptions: FilterDropdownOption<string>[] = (cabangsData?.data ?? []).map((company) => ({
    value: company.id,
    label: company.company_cabang ? company.company_name : `${company.company_name} (Pusat)`,
  }))

  const listQuery: InventoryListQuery = {
    search: debouncedSearch || undefined,
    filter: [
      ...(companyId ? [{ key: 'company_id' as const, operator: 'equal' as const, value: companyId }] : []),
      ...(adjustmentType
        ? [{ key: 'type_of_adjustment' as const, operator: 'equal' as const, value: adjustmentType }]
        : []),
      ...(status ? [{ key: 'status_document' as const, operator: 'equal' as const, value: status }] : []),
    ],
    sort: 'created_at',
    order: 'desc',
  }

  const { data, isLoading, isError } = useInventories({ ...listQuery, page, limit: PAGE_SIZE })
  const inventories = data?.data ?? []
  const draftCount = data?.count_document_draft ?? 0
  const finishedCount = data?.count_document_selesai ?? 0
  const productCount = data?.count_product ?? 0

  const currentPage = data?.meta.page ?? page
  const totalPages = Math.max(1, data?.meta.total_pages ?? 1)
  const totalItems = data?.meta.total ?? 0
  const rangeStart = inventories.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const rangeEnd = rangeStart === 0 ? 0 : rangeStart + inventories.length - 1

  const resetPage = () => setPage(1)

  // Downloads every document that matches the active filters within the chosen date range.
  // Fetched page by page (the API caps `limit` at 100), so only that slice of data is requested
  const handleExport = async ({ startDate, endDate }: ExportDateRange) => {
    const exportQuery: InventoryListQuery = { ...listQuery, start_date: startDate, end_date: endDate, limit: EXPORT_PAGE_SIZE }
    let documents: Inventory[] = []
    try {
      const firstPage = await getInventories({ ...exportQuery, page: 1 })
      documents = firstPage.data
      for (let nextPage = 2; nextPage <= firstPage.meta.total_pages; nextPage += 1) {
        const pageData = await getInventories({ ...exportQuery, page: nextPage })
        documents = documents.concat(pageData.data)
      }
    } catch (error) {
      throw new Error(getApiErrorMessage(error))
    }

    if (documents.length === 0) throw new Error('Tidak ada data inventory pada rentang tanggal ini')

    downloadCsv(
      [
        ['Produk', 'SKU', 'Cabang', 'Jenis', 'Jumlah', 'Alasan', 'Catatan', 'Status', 'Dibuat', 'Dibuat Oleh'],
        ...documents.map((item) => [
          item.product?.name ?? '',
          item.product?.sku ?? '',
          item.company?.company_name ?? '',
          item.type_of_adjustment,
          formatAdjustedQuantity(item),
          item.reason,
          item.notes ?? '',
          item.status_document,
          new Date(item.created_at).toLocaleString('id-ID'),
          item.created_by,
        ]),
      ],
      `inventory_${startDate}_${endDate}.csv`,
    )
  }

  const showToast = ({ title, description }: { title: string; description: string }) =>
    setToast({ message: title, description })

  const getMenuItems = (inventory: Inventory): ActionMenuItem[] => [
    { label: 'Lihat Detail', icon: <Eye size={16} />, onClick: () => setSelectedId(inventory.id) },
    // The API rejects changes to a finished document
    ...(inventory.status_document === 'Draft'
      ? [{ label: 'Ubah', icon: <Pencil size={16} />, onClick: () => setAdjustmentTarget({ mode: 'edit', inventory }) }]
      : []),
  ]

  let listMessage: ReactNode = null
  if (isLoading) {
    listMessage = <p className="py-10 text-center text-sm text-[#8f99a7]">Memuat data inventory...</p>
  } else if (isError) {
    listMessage = (
      <p className="py-10 text-center text-sm text-[#d1293d]">Data inventory gagal dimuat. Silakan coba lagi.</p>
    )
  } else if (inventories.length === 0) {
    listMessage = <p className="py-10 text-center text-sm text-[#8f99a7]">Belum ada penyesuaian stok</p>
  }

  return (
    <DashboardLayout pageTitle="Inventory">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        {toast && <SuccessToast message={toast.message} description={toast.description} onClose={closeToast} />}

        <PageHeader
          title="Inventory"
          description="Catat belanjaan dan produk yang memakainya, serta penyesuaian stok di setiap cabang."
          actionLabel={tab === 'batches' ? 'Tambah Stok Masuk' : 'Penyesuaian Stok'}
          onAction={() => (tab === 'batches' ? setBatchTarget({ mode: 'create' }) : setAdjustmentTarget({ mode: 'create' }))}
        />

        <div role="tablist" className="flex w-full gap-6 overflow-x-auto border-b [scrollbar-width:none] border-[#ebedf1]">
          {TAB_OPTIONS.map((option) => {
            const isActive = option.value === tab
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setTab(option.value)}
                className={`shrink-0 border-b-2 pb-2.5 text-sm leading-[1.4] whitespace-nowrap ${
                  isActive ? 'border-[#4e5bd6] font-semibold text-[#4e5bd6]' : 'border-transparent font-medium text-[#6a7789]'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>

        {tab === 'batches' ? (
          <BatchList
            onEdit={(batch) => setBatchTarget({ mode: 'edit', batch })}
            onBuyAgain={(previous) => setBatchTarget({ mode: 'create', previous })}
            onDeleted={showToast}
          />
        ) : (
          <>
            <div className="grid w-full grid-cols-2 gap-4 lg:flex">
              <AccentSummaryCard
                label="Total Dokumen"
                value={(draftCount + finishedCount).toLocaleString('id-ID')}
                unit="Dokumen"
                description="Seluruh penyesuaian stok"
                accentColor="#ced2ff"
                iconBg="#dcdef7"
                icon={<DynamicLucideIcon name="file-text" size={16} className="text-[#4e5bd6]" />}
              />
              <AccentSummaryCard
                label="Produk Disesuaikan"
                value={productCount.toLocaleString('id-ID')}
                unit="Produk"
                description="Produk dengan penyesuaian stok"
                accentColor="#c1fffb"
                iconBg="#e8f8f7"
                icon={<DynamicLucideIcon name="package" size={16} className="text-[#1a9e94]" />}
              />
              <AccentSummaryCard
                label="Draft"
                value={draftCount.toLocaleString('id-ID')}
                unit="Dokumen"
                description="Masih bisa diubah"
                accentColor="#ffeccf"
                iconBg="#fff5e5"
                icon={<DynamicLucideIcon name="file-pen-line" size={16} className="text-[#cb7b00]" />}
              />
              <AccentSummaryCard
                label="Selesai"
                value={finishedCount.toLocaleString('id-ID')}
                unit="Dokumen"
                description="Sudah final, tidak bisa diubah"
                accentColor="#d3f5e1"
                iconBg="#e7f4ec"
                icon={<DynamicLucideIcon name="circle-check" size={16} className="text-[#149042]" />}
              />
            </div>

            <ListToolbar
              search={
                <ToolbarSearch
                  value={search}
                  onChange={(value) => {
                    setSearch(value)
                    resetPage()
                  }}
                  placeholder="Cari produk, SKU, cabang, atau alasan..."
                />
              }
            >
              <FilterDropdown
                allLabel="Semua Cabang"
                icon="store"
                searchPlaceholder="Cari cabang..."
                options={companyOptions}
                value={companyId}
                onChange={(value) => {
                  setCompanyId(value)
                  resetPage()
                }}
              />

              <FilterDropdown
                allLabel="Semua Jenis"
                icon="arrow-up-down"
                options={TYPE_OPTIONS}
                value={adjustmentType}
                onChange={(value) => {
                  setAdjustmentType(value)
                  resetPage()
                }}
              />

              <FilterDropdown
                allLabel="Semua Status"
                icon="circle-dot"
                options={STATUS_OPTIONS}
                value={status}
                onChange={(value) => {
                  setStatus(value)
                  resetPage()
                }}
              />

              <ToolbarExportButton onClick={() => setIsExportOpen(true)} />
            </ListToolbar>

            <ResponsiveList
              message={listMessage}
              cards={inventories.map((inventory) => (
                <InventoryCard
                  key={inventory.id}
                  inventory={inventory}
                  menuItems={getMenuItems(inventory)}
                  onView={() => setSelectedId(inventory.id)}
                />
              ))}
            >
              <div className="flex min-w-[1180px] flex-col items-start">
                <div className="flex h-[41px] w-full items-center gap-4 border-b border-[#ebedf1] bg-[#fafafb] px-4">
                  <p className="min-w-0 flex-1 text-xs leading-[1.4] font-medium text-[#797c81]">Produk</p>
                  <p className="w-[150px] shrink-0 text-xs leading-[1.4] font-medium text-[#797c81]">Cabang</p>
                  <p className="w-[110px] shrink-0 text-xs leading-[1.4] font-medium text-[#797c81]">Jenis</p>
                  <p className="w-24 shrink-0 text-right text-xs leading-[1.4] font-medium text-[#797c81]">Jumlah</p>
                  <p className="w-[140px] shrink-0 text-xs leading-[1.4] font-medium text-[#797c81]">Alasan</p>
                  <p className="w-[96px] shrink-0 text-xs leading-[1.4] font-medium text-[#797c81]">Status</p>
                  <p className="w-[170px] shrink-0 text-xs leading-[1.4] font-medium text-[#797c81]">Dibuat Oleh</p>
                  <p className="w-[132px] shrink-0 text-xs leading-[1.4] font-medium text-[#797c81]">
                    Terakhir Diperbarui
                  </p>
                  <p className="w-14 shrink-0 text-center text-xs leading-[1.4] font-medium text-[#797c81]">Aksi</p>
                </div>

                {inventories.map((inventory, index) => (
                  <InventoryTableRow
                    key={inventory.id}
                    inventory={inventory}
                    isAlternate={index % 2 === 1}
                    menuItems={getMenuItems(inventory)}
                    onViewDetail={() => setSelectedId(inventory.id)}
                  />
                ))}
              </div>
            </ResponsiveList>

            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onChange={setPage}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              totalItems={totalItems}
              itemLabel="dokumen"
            />
          </>
        )}
      </div>

      <InventoryDetailDrawer
        inventoryId={selectedId}
        onClose={() => setSelectedId(null)}
        onSelect={setSelectedId}
        onEdit={(inventory) => setAdjustmentTarget({ mode: 'edit', inventory })}
        onAdjustAgain={(inventory) => setAdjustmentTarget({ mode: 'create', prefill: inventory })}
        onFinalized={showToast}
      />

      <ExportDateRangeModal
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        onExport={handleExport}
        itemLabel="inventory"
      />

      {batchTarget && (
        <BatchFormDrawer
          target={batchTarget}
          onClose={() => setBatchTarget(null)}
          onSaved={(message) => {
            setBatchTarget(null)
            showToast(message)
          }}
        />
      )}

      <InventoryAdjustmentDrawer
        target={adjustmentTarget}
        onClose={() => setAdjustmentTarget(null)}
        onSaved={(message) => {
          setAdjustmentTarget(null)
          showToast(message)
        }}
      />
    </DashboardLayout>
  )
}
