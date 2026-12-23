import PageHeader from '../../components/global/PageHeader'
import ListToolbar, { ToolbarSearch, ToolbarExportButton } from '../../components/global/ListToolbar'
import { Eye, Pencil } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import { useCabangs } from '../../api/cabang'
import {
  getPurchases,
  usePurchases,
  type Purchase,
  type PurchaseListQuery,
  type PurchaseStatus,
} from '../../api/purchase'
import DashboardLayout from '../../components/global/DashboardLayout'
import type { ActionMenuItem } from '../../components/global/ActionMenu'
import ExportDateRangeModal, { type ExportDateRange } from '../../components/global/ExportDateRangeModal'
import FilterDropdown, { type FilterDropdownOption } from '../../components/global/FilterDropdown'
import Pagination from '../../components/global/Pagination'
import ResponsiveList from '../../components/global/ResponsiveList'
import { SuccessToast } from '../../components/global/SuccessToast'
import ExpenseDetailDrawer from '../../components/pengeluaran/ExpenseDetailDrawer'
import ExpenseFormDrawer, { type ExpenseFormTarget } from '../../components/pengeluaran/ExpenseFormDrawer'
import ExpenseCard from '../../components/pengeluaran/ExpenseCard'
import ExpenseTableRow from '../../components/pengeluaran/ExpenseTableRow'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { downloadCsv } from '../../utils/csv'
import { getApiErrorMessage } from '../../lib/apiError'
import { toIsoDate } from '../../utils/period'
import SummaryStrip, { SummaryDot } from '../../components/global/SummaryStrip'
import { EXPENSE_STATUSES, formatQuantity, formatRupiahAmount } from './types'

const PAGE_SIZE = 10
/** The API caps `limit` at 100 */
const EXPORT_PAGE_SIZE = 100

type Period = 'this_month' | 'last_month' | 'last_90_days'

const PERIOD_OPTIONS: FilterDropdownOption<Period>[] = [
  { value: 'this_month', label: 'Bulan Ini' },
  { value: 'last_month', label: 'Bulan Lalu' },
  { value: 'last_90_days', label: '90 Hari Terakhir' },
]

const STATUS_OPTIONS: FilterDropdownOption<PurchaseStatus>[] = EXPENSE_STATUSES.map((value) => ({ value, label: value }))

/** Inclusive YYYY-MM-DD range sent as start_date/end_date, and a short label for the summary, e.g. "Nov 2026" */
function getPeriodRange(period: Period | null): { start?: string; end?: string; label: string } {
  const today = new Date()
  const monthLabel = (date: Date) => date.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })

  if (period === 'this_month') {
    return {
      start: toIsoDate(new Date(today.getFullYear(), today.getMonth(), 1)),
      end: toIsoDate(today),
      label: monthLabel(today),
    }
  }
  if (period === 'last_month') {
    const firstDay = new Date(today.getFullYear(), today.getMonth() - 1, 1)
    return {
      start: toIsoDate(firstDay),
      end: toIsoDate(new Date(today.getFullYear(), today.getMonth(), 0)),
      label: monthLabel(firstDay),
    }
  }
  if (period === 'last_90_days') {
    // 90 days including today, the API's maximum range
    const start = new Date(today)
    start.setDate(start.getDate() - 89)
    return { start: toIsoDate(start), end: toIsoDate(today), label: '90 hari terakhir' }
  }
  return { label: 'Semua periode' }
}

export default function ExpenseList() {
  const [search, setSearch] = useState('')
  const [period, setPeriod] = useState<Period | null>('this_month')
  const [status, setStatus] = useState<PurchaseStatus | null>(null)
  /** Company id from /cabangs */
  const [branchId, setBranchId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [selectedPurchaseId, setSelectedPurchaseId] = useState<string | null>(null)
  // Holds a snapshot of the edited purchase, so re-renders of this page never reset the form while it is open
  const [formTarget, setFormTarget] = useState<ExpenseFormTarget | null>(null)
  const [returnToDetailAfterEdit, setReturnToDetailAfterEdit] = useState(false)
  const [toast, setToast] = useState<{ message: string; description: string } | null>(null)
  const closeToast = useCallback(() => setToast(null), [])
  const debouncedSearch = useDebouncedValue(search.trim())

  const { data: cabangsData } = useCabangs({ sort: 'company_name', order: 'asc', limit: 100 })
  const branchOptions: FilterDropdownOption<string>[] = (cabangsData?.data ?? []).map((company) => ({
    value: company.id,
    label: company.company_cabang ? company.company_name : `${company.company_name} (Pusat)`,
  }))

  const periodRange = getPeriodRange(period)
  const listQuery: PurchaseListQuery = {
    search: debouncedSearch || undefined,
    start_date: periodRange.start,
    end_date: periodRange.end,
    filter: [
      ...(branchId ? [{ key: 'company_id' as const, operator: 'equal' as const, value: branchId }] : []),
      ...(status ? [{ key: 'status' as const, operator: 'equal' as const, value: status }] : []),
    ],
    sort: 'purchase_date',
    order: 'desc',
  }

  const { data, isLoading, isError } = usePurchases({ ...listQuery, page, limit: PAGE_SIZE })
  const purchases = data?.data ?? []
  // The summary follows the period, branch and search filters but not the status filter
  const draftCount = data?.count_draft ?? 0
  const finishedCount = data?.count_selesai ?? 0
  const voidCount = data?.count_void ?? 0
  const totalSpending = Number(data?.total_belanja ?? 0)

  const currentPage = data?.meta.page ?? page
  const totalPages = Math.max(1, data?.meta.total_pages ?? 1)
  const totalItems = data?.meta.total ?? 0
  const rangeStart = purchases.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const rangeEnd = rangeStart === 0 ? 0 : rangeStart + purchases.length - 1

  const openEdit = (purchase: Purchase, fromDetail: boolean) => {
    setSelectedPurchaseId(null)
    setReturnToDetailAfterEdit(fromDetail)
    setFormTarget({ mode: 'edit', purchase })
  }

  const openCreate = () => {
    setReturnToDetailAfterEdit(false)
    setFormTarget({ mode: 'create' })
  }

  const handleSaved = (purchase: Purchase, message: { title: string; description: string }) => {
    if (formTarget?.mode === 'edit' && returnToDetailAfterEdit) setSelectedPurchaseId(purchase.id)
    if (formTarget?.mode === 'create') setPage(1)
    setFormTarget(null)
    setToast({ message: message.title, description: message.description })
  }

  const handleCloseForm = () => {
    if (formTarget?.mode === 'edit' && returnToDetailAfterEdit) setSelectedPurchaseId(formTarget.purchase.id)
    setFormTarget(null)
  }

  // Downloads every purchase that matches the active filters within the chosen date range, one line per item.
  // Fetched page by page (the API caps `limit` at 100), so only that slice of data is requested
  const handleExport = async ({ startDate, endDate }: ExportDateRange) => {
    const exportQuery: PurchaseListQuery = { ...listQuery, start_date: startDate, end_date: endDate, limit: EXPORT_PAGE_SIZE }
    let rows: Purchase[] = []
    try {
      const firstPage = await getPurchases({ ...exportQuery, page: 1 })
      rows = firstPage.data
      for (let nextPage = 2; nextPage <= firstPage.meta.total_pages; nextPage += 1) {
        const pageData = await getPurchases({ ...exportQuery, page: nextPage })
        rows = rows.concat(pageData.data)
      }
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Export gagal. Silakan coba lagi.'))
    }

    if (rows.length === 0) throw new Error('Tidak ada data pengeluaran pada rentang tanggal ini')

    downloadCsv(
      [
        ['Tanggal', 'No. Pengeluaran', 'Supplier', 'Barang', 'Jumlah', 'Harga Satuan', 'Subtotal', 'Cabang', 'Dicatat Oleh', 'Status', 'Invoice'],
        ...rows.flatMap((purchase) =>
          (purchase.items ?? []).map((item) => [
            purchase.purchase_date,
            purchase.purchase_number,
            purchase.supplier_name ?? '',
            item.item_name,
            `${formatQuantity(item.quantity)} ${item.unit}`,
            String(Number(item.unit_price)),
            String(Number(item.subtotal)),
            purchase.company?.company_name ?? '',
            purchase.created_by,
            purchase.status,
            purchase.attachment_url ?? '',
          ]),
        ),
      ],
      `pengeluaran_${startDate}_${endDate}.csv`,
    )
  }

  const resetPage =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value)
      setPage(1)
    }

  const getMenuItems = (purchase: Purchase): ActionMenuItem[] => [
    { label: 'Lihat Detail', icon: <Eye size={16} />, onClick: () => setSelectedPurchaseId(purchase.id) },
    // Only a draft can still be changed
    ...(purchase.status === 'Draft'
      ? [{ label: 'Ubah', icon: <Pencil size={16} />, onClick: () => openEdit(purchase, false) }]
      : []),
  ]

  let listMessage: ReactNode = null
  if (isLoading) {
    listMessage = <p className="py-10 text-center text-sm text-[#8f99a7]">Memuat data pengeluaran...</p>
  } else if (isError) {
    listMessage = (
      <p className="py-10 text-center text-sm text-[#d1293d]">Data pengeluaran gagal dimuat. Silakan coba lagi.</p>
    )
  } else if (purchases.length === 0) {
    listMessage = <p className="py-10 text-center text-sm text-[#8f99a7]">Tidak ada pengeluaran ditemukan</p>
  }

  return (
    <DashboardLayout pageTitle="Pengeluaran">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        {toast && <SuccessToast message={toast.message} description={toast.description} onClose={closeToast} />}

        <PageHeader
          title="Pengeluaran"
          description="Catat belanja barang dan biaya operasional perusahaan di setiap cabang."
          actionLabel="Catat Pengeluaran"
          onAction={openCreate}
        />

        <SummaryStrip
          items={[
            {
              label: (
                <>
                  <span>Total Belanja</span>
                  <SummaryDot />
                  <span>{periodRange.label}</span>
                </>
              ),
              value: formatRupiahAmount(totalSpending),
              note: `dari ${finishedCount} pengeluaran selesai`,
              highlight: true,
            },
            {
              label: 'Pengeluaran Tercatat',
              value: `${draftCount + finishedCount + voidCount} transaksi`,
              note: (
                <>
                  <span>{finishedCount} selesai</span>
                  <SummaryDot />
                  <span>{voidCount} void</span>
                </>
              ),
            },
            { label: 'Menunggu Selesai', value: `${draftCount} draft`, note: 'belum dihitung di total belanja' },
          ]}
        />

        <ListToolbar
          search={
            <ToolbarSearch
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari nomor pengeluaran, supplier, atau catatan..."
            />
          }
        >
          <FilterDropdown allLabel="Semua Periode" icon="calendar" options={PERIOD_OPTIONS} value={period} onChange={resetPage(setPeriod)} />

          <FilterDropdown allLabel="Semua Status" icon="circle-dot" options={STATUS_OPTIONS} value={status} onChange={resetPage(setStatus)} />

          {/* Nothing to choose when the user may manage only one branch */}
          {branchOptions.length > 1 && (
            <FilterDropdown
              allLabel="Semua Cabang"
              icon="store"
              searchPlaceholder="Cari cabang..."
              options={branchOptions}
              value={branchId}
              onChange={resetPage(setBranchId)}
            />
          )}

          <ToolbarExportButton onClick={() => setIsExportOpen(true)} />
        </ListToolbar>

        <ResponsiveList
          message={listMessage}
          cards={purchases.map((purchase) => (
            <ExpenseCard
              key={purchase.id}
              purchase={purchase}
              menuItems={getMenuItems(purchase)}
              onView={() => setSelectedPurchaseId(purchase.id)}
            />
          ))}
        >
          <div className="flex min-w-[1180px] flex-col items-start">
            <div className="flex h-[41px] w-full items-center gap-4 border-b border-[#ebedf1] bg-[#fafafb] px-4 text-xs leading-[1.4] font-medium whitespace-nowrap text-[#797c81]">
              <p className="w-[88px] shrink-0">Tanggal</p>
              <p className="w-[190px] shrink-0">No. Pengeluaran</p>
              <p className="w-[136px] shrink-0">Supplier</p>
              <p className="min-w-[180px] flex-1">Barang</p>
              <p className="w-[120px] shrink-0">Cabang</p>
              <p className="w-[110px] shrink-0 text-right">Total</p>
              <p className="w-[120px] shrink-0">Dicatat oleh</p>
              <p className="w-[72px] shrink-0">Status</p>
              <p className="w-10 shrink-0 text-center">Aksi</p>
            </div>

            {purchases.map((purchase, index) => (
              <ExpenseTableRow
                key={purchase.id}
                purchase={purchase}
                isAlternate={index % 2 === 1}
                menuItems={getMenuItems(purchase)}
                onViewDetail={() => setSelectedPurchaseId(purchase.id)}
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
          itemLabel="pengeluaran"
        />
      </div>

      <ExpenseDetailDrawer
        purchaseId={selectedPurchaseId}
        onClose={() => setSelectedPurchaseId(null)}
        onEdit={(purchase) => openEdit(purchase, true)}
      />

      <ExpenseFormDrawer target={formTarget} onClose={handleCloseForm} onSaved={handleSaved} />

      <ExportDateRangeModal
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        onExport={handleExport}
        itemLabel="pengeluaran"
      />
    </DashboardLayout>
  )
}
