import { History } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { getTransactions, transactionDetailOptions, transactionsOptions, type TransactionListQuery } from '../../api/transaction'
import DetailMissingNotice from '../../components/global/DetailMissingNotice'
import EmptyState from '../../components/global/EmptyState'
import ShoppingCartIcon from '../../icon/ShoppingCartIcon'
import DashboardLayout from '../../components/global/DashboardLayout'
import ExportDateRangeModal, { type ExportDateRange } from '../../components/global/ExportDateRangeModal'
import BranchFilter from '../../components/global/BranchFilter'
import FilterDropdown, { type FilterDropdownOption } from '../../components/global/FilterDropdown'
import ListToolbar, { ToolbarExportButton, ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import SummaryStrip, { SummaryDot } from '../../components/global/SummaryStrip'
import { HistoryTabs } from '../../components/riwayat-transaksi/HistoryTabs'
import { TransactionDetailDrawer } from '../../components/riwayat-transaksi/TransactionDetailDrawer'
import { TransactionTable } from '../../components/riwayat-transaksi/TransactionTable'
import { usePaymentMethodOptions } from '../../components/riwayat-transaksi/usePaymentMethodOptions'
import { useActiveBranch, useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useDetailView } from '../../hooks/useDetailParam'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatCompactRupiah, formatRupiahWithPrefix } from '../../utils/currency'
import { downloadCsv } from '../../utils/csv'
import { toIsoDate } from '../../utils/period'
import { PAYMENT_METHOD_LABELS } from '../kasir/types'
import { summarizeLines, TRANSACTION_STATUS_LABELS, type Transaction, type TransactionStatus } from './types'

/** The API caps `limit` at 100 */
const EXPORT_PAGE_SIZE = 100

type Period = 'today' | 'last_7_days' | 'this_month' | 'last_month' | 'last_90_days'

const PERIOD_OPTIONS: FilterDropdownOption<Period>[] = [
  { value: 'today', label: 'Hari Ini' },
  { value: 'last_7_days', label: '7 Hari Terakhir' },
  { value: 'this_month', label: 'Bulan Ini' },
  { value: 'last_month', label: 'Bulan Lalu' },
  { value: 'last_90_days', label: '90 Hari Terakhir' },
]

const STATUS_OPTIONS: FilterDropdownOption<TransactionStatus>[] = (Object.keys(TRANSACTION_STATUS_LABELS) as TransactionStatus[]).map(
  (value) => ({ value, label: TRANSACTION_STATUS_LABELS[value] }),
)

/** Inclusive YYYY-MM-DD range of a period, and a short label for the summary */
function getPeriodRange(period: Period | null): { start?: string; end?: string; label: string } {
  const now = new Date()
  const day = (offsetDays: number) => toIsoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays))
  const monthLabel = (date: Date) => date.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })

  switch (period) {
    case 'today':
      return { start: day(0), end: day(0), label: 'Hari ini' }
    case 'last_7_days':
      return { start: day(-6), end: day(0), label: '7 hari terakhir' }
    case 'this_month':
      return { start: toIsoDate(new Date(now.getFullYear(), now.getMonth(), 1)), end: day(0), label: monthLabel(now) }
    case 'last_month': {
      const firstDay = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      return { start: toIsoDate(firstDay), end: toIsoDate(new Date(now.getFullYear(), now.getMonth(), 0)), label: monthLabel(firstDay) }
    }
    case 'last_90_days':
      return { start: day(-89), end: day(0), label: '90 hari terakhir' }
    default:
      return { label: 'Semua periode' }
  }
}

export default function TransactionHistory() {
  const pageSize = usePageSize()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [period, setPeriod] = useState<Period | null>('this_month')
  const [method, setMethod] = useState<string | null>(null)
  const [status, setStatus] = useState<TransactionStatus | null>(null)
  const methodOptions = usePaymentMethodOptions()
  const { branches, branchId } = useActiveBranch()
  const [page, setPage] = useBranchPage(branchId)
  const { view: selected, setView: setSelected, isMissing, dismissMissing } = useDetailView(transactionDetailOptions)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const debouncedSearch = useDebouncedValue(search.trim())

  const periodRange = getPeriodRange(period)
  const listQuery: TransactionListQuery = {
    search: debouncedSearch || undefined,
    payment_method: method ?? undefined,
    start_date: periodRange.start,
    end_date: periodRange.end,
    filter: [
      ...(branchId ? [{ key: 'company_id' as const, operator: 'equal' as const, value: branchId }] : []),
      ...(status ? [{ key: 'status' as const, operator: 'equal' as const, value: status }] : []),
    ],
    sort: 'created_at',
    order: 'desc',
  }
  const { data, isLoading, isError, more } = usePagedQuery((page) => transactionsOptions({ ...listQuery, page, limit: pageSize }), page)
  const transactions = data?.data ?? []
  // The figures follow every filter except the status
  const totalReturned = data?.total_returned ?? 0
  const totalSales = (data?.total_sales ?? 0) - totalReturned
  const paidCount = data?.count_paid ?? 0
  const pendingCount = data?.count_pending ?? 0
  const cancelledCount = data?.count_cancelled ?? 0
  const refundedCount = data?.count_refunded ?? 0

  const currentPage = data?.meta.page ?? page
  const totalItems = data?.meta.total ?? 0
  const rangeStart = transactions.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  const resetPage =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value)
      setPage(1)
    }

  const handleExport = async ({ startDate, endDate }: ExportDateRange) => {
    const exportQuery = { ...listQuery, start_date: startDate, end_date: endDate, limit: EXPORT_PAGE_SIZE }
    const rows: Transaction[] = []
    try {
      for (let nextPage = 1, totalPages = 1; nextPage <= totalPages; nextPage += 1) {
        const result = await getTransactions({ ...exportQuery, page: nextPage })
        rows.push(...result.data)
        totalPages = result.meta.total_pages
      }
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Export gagal. Silakan coba lagi.'))
    }
    if (rows.length === 0) throw new Error('Tidak ada transaksi pada rentang tanggal tersebut.')

    downloadCsv(
      [
        ['No. Transaksi', 'Tanggal', 'Jam', 'Asal', 'Cabang', 'Kasir', 'Metode Bayar', 'Item', 'Subtotal', 'Pajak', 'Total', 'Status', 'ID Midtrans'],
        ...rows.map((item) => {
          const date = new Date(item.date)
          return [
            item.number,
            date.toLocaleDateString('id-ID'),
            date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false }),
            item.source,
            item.branch,
            item.cashier,
            PAYMENT_METHOD_LABELS[item.method],
            summarizeLines(item.lines),
            String(item.subtotal),
            String(item.tax),
            String(item.total),
            `${TRANSACTION_STATUS_LABELS[item.status]}${item.isTest ? ' (tes)' : ''}`,
            item.proof?.provider === 'MIDTRANS' ? (item.proof.transaction_id ?? '') : '',
          ]
        }),
      ],
      `riwayat-transaksi_${startDate}_${endDate}.csv`,
    )
  }

  const hasFilter = Boolean(debouncedSearch || method || status)
  let listMessage: ReactNode = null
  if (isLoading) {
    listMessage = <p className="py-14 text-center text-sm text-[#8f99a7]">Memuat transaksi...</p>
  } else if (isError) {
    listMessage = <p className="py-14 text-center text-sm text-[#d1293d]">Transaksi gagal dimuat. Silakan coba lagi.</p>
  } else if (transactions.length === 0) {
    listMessage = hasFilter ? (
      <p className="py-14 text-center text-sm text-[#8f99a7]">Tidak ada transaksi yang cocok dengan filter</p>
    ) : (
      <EmptyState
        icon={<History size={24} />}
        title="Belum ada transaksi"
        description="Transaksi yang dibayar di Kasir pada periode ini akan muncul di sini."
      />
    )
  }

  return (
    <DashboardLayout pageTitle="Riwayat Transaksi">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        <PageHeader
          title="Riwayat Transaksi"
          description="Lihat semua transaksi penjualan dari kasir di setiap cabang, lengkap dengan item dan metode pembayarannya."
          actionLabel="Buka Kasir"
          actionIcon={<ShoppingCartIcon size={18} className="text-[#fdfeff]" />}
          onAction={() => navigate('/kasir')}
        />
        <HistoryTabs />
        {isMissing && <DetailMissingNotice onClose={dismissMissing} />}

        <SummaryStrip
          items={[
            {
              label: (
                <>
                  <span>Total Penjualan</span>
                  <SummaryDot />
                  <span>{periodRange.label}</span>
                </>
              ),
              value: formatRupiahWithPrefix(totalSales),
              note: totalReturned > 0 ? `setelah return ${formatCompactRupiah(totalReturned)}` : `dari ${paidCount} transaksi lunas`,
              highlight: true,
            },
            {
              label: 'Transaksi Tercatat',
              value: `${paidCount + pendingCount + cancelledCount + refundedCount} transaksi`,
              note: (
                <>
                  {pendingCount > 0 && (
                    <>
                      <span>{pendingCount} menunggu</span>
                      <SummaryDot />
                    </>
                  )}
                  <span>{cancelledCount} dibatalkan</span>
                  <SummaryDot />
                  <span>{refundedCount} refund</span>
                </>
              ),
            },
            {
              label: 'Rata-rata Transaksi',
              value: formatRupiahWithPrefix(paidCount ? Math.round(totalSales / paidCount) : 0),
              note: 'per transaksi lunas',
            },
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
              placeholder="Cari nomor transaksi, produk, atau kasir..."
            />
          }
        >
          <FilterDropdown allLabel="Semua Periode" icon="calendar" options={PERIOD_OPTIONS} value={period} onChange={resetPage(setPeriod)} />
          <FilterDropdown allLabel="Semua Metode" icon="wallet" options={methodOptions} value={method} onChange={resetPage(setMethod)} />
          <FilterDropdown allLabel="Semua Status" icon="circle-dot" options={STATUS_OPTIONS} value={status} onChange={resetPage(setStatus)} />
          {branches.length > 1 && <BranchFilter />}
          <ToolbarExportButton onClick={() => setIsExportOpen(true)} />
        </ListToolbar>

        <TransactionTable rows={transactions} message={listMessage} onView={setSelected} />

        <Pagination
          page={currentPage}
          totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
          onChange={setPage}
          rangeStart={rangeStart}
          rangeEnd={rangeStart === 0 ? 0 : rangeStart + transactions.length - 1}
          totalItems={totalItems}
          itemLabel="transaksi"
          more={more}
        />
      </div>

      <TransactionDetailDrawer transaction={selected} onClose={() => setSelected(null)} onUpdated={setSelected} />
      <ExportDateRangeModal open={isExportOpen} onClose={() => setIsExportOpen(false)} onExport={handleExport} itemLabel="transaksi" />
    </DashboardLayout>
  )
}
