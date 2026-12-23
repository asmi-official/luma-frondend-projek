import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCabangs } from '../../api/cabang'
import { getSales, useSales, type SaleListQuery } from '../../api/sale'
import ShoppingCartIcon from '../../icon/ShoppingCartIcon'
import DashboardLayout from '../../components/global/DashboardLayout'
import ExportDateRangeModal, { type ExportDateRange } from '../../components/global/ExportDateRangeModal'
import FilterDropdown, { type FilterDropdownOption } from '../../components/global/FilterDropdown'
import ListToolbar, { ToolbarExportButton, ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import SummaryStrip, { SummaryDot } from '../../components/global/SummaryStrip'
import { TransactionDetailDrawer } from '../../components/riwayat-transaksi/TransactionDetailDrawer'
import { TransactionTable } from '../../components/riwayat-transaksi/TransactionTable'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { downloadCsv } from '../../utils/csv'
import { lastDaysRange } from '../../utils/period'
import { PAYMENT_METHOD_LABELS, PAYMENT_METHOD_RECEIPT_LABELS, type PaymentMethod } from '../kasir/types'
import { summarizeLines, toTransaction, TRANSACTION_STATUS_LABELS, type Transaction, type TransactionStatus } from './types'

const PAGE_SIZE = 10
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

const METHOD_OPTIONS: FilterDropdownOption<PaymentMethod>[] = (Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((value) => ({
  value,
  label: PAYMENT_METHOD_LABELS[value],
}))

const STATUS_OPTIONS: FilterDropdownOption<TransactionStatus>[] = (Object.keys(TRANSACTION_STATUS_LABELS) as TransactionStatus[]).map(
  (value) => ({ value, label: TRANSACTION_STATUS_LABELS[value] }),
)

/** The period as the API's inclusive date range (none for all time), and a short label for the summary */
function getPeriodRange(period: Period | null): { range: { start_date?: string; end_date?: string }; label: string } {
  const now = new Date()
  const monthLabel = (date: Date) => date.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })

  switch (period) {
    case 'today':
      return { range: lastDaysRange(1), label: 'Hari ini' }
    case 'last_7_days':
      return { range: lastDaysRange(7), label: '7 hari terakhir' }
    case 'this_month':
      return { range: lastDaysRange(now.getDate()), label: monthLabel(now) }
    case 'last_month': {
      // Day 0 is the last day of the month before
      const lastDay = new Date(now.getFullYear(), now.getMonth(), 0)
      return { range: lastDaysRange(lastDay.getDate(), lastDay), label: monthLabel(lastDay) }
    }
    case 'last_90_days':
      return { range: lastDaysRange(90), label: '90 hari terakhir' }
    default:
      return { range: {}, label: 'Semua periode' }
  }
}

export default function TransactionHistory() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [period, setPeriod] = useState<Period | null>('this_month')
  const [method, setMethod] = useState<PaymentMethod | null>(null)
  const [status, setStatus] = useState<TransactionStatus | null>(null)
  const [branch, setBranch] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Transaction | null>(null)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const debouncedSearch = useDebouncedValue(search.trim())

  const { data: cabangsData } = useCabangs({ sort: 'company_name', order: 'asc', limit: 100 })
  const branchOptions: FilterDropdownOption<string>[] = (cabangsData?.data ?? []).map((company) => ({
    value: company.id,
    label: company.company_cabang ? company.company_name : `${company.company_name} (Pusat)`,
  }))

  const { range, label: periodLabel } = getPeriodRange(period)

  /** Every filter except the period, shared by the table and the export */
  const listQuery: SaleListQuery = {
    search: debouncedSearch || undefined,
    filter: [
      ...(method ? [{ key: 'payment_method' as const, operator: 'equal' as const, value: method }] : []),
      ...(status ? [{ key: 'status' as const, operator: 'equal' as const, value: status }] : []),
      ...(branch ? [{ key: 'company_id' as const, operator: 'equal' as const, value: branch }] : []),
    ],
    sort: 'created_at',
    order: 'desc',
  }

  const { data, isLoading, isError } = useSales({ ...listQuery, ...range, page, limit: PAGE_SIZE })
  const rows = (data?.data ?? []).map(toTransaction)
  const totalSales = data?.total_sales ?? 0
  const count = data?.meta.total ?? 0
  const currentPage = data?.meta.page ?? page
  const totalPages = Math.max(1, data?.meta.total_pages ?? 1)

  const resetPage =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value)
      setPage(1)
    }

  const handleExport = async ({ startDate, endDate }: ExportDateRange) => {
    const exportQuery: SaleListQuery = { ...listQuery, start_date: startDate, end_date: endDate, limit: EXPORT_PAGE_SIZE }
    let rows: Transaction[] = []
    try {
      let lastPage = 1
      for (let nextPage = 1; nextPage <= lastPage; nextPage += 1) {
        const pageData = await getSales({ ...exportQuery, page: nextPage })
        rows = rows.concat(pageData.data.map(toTransaction))
        lastPage = pageData.meta.total_pages
      }
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Export gagal. Silakan coba lagi.'), { cause: error })
    }
    if (rows.length === 0) throw new Error('Tidak ada transaksi pada rentang tanggal tersebut.')

    downloadCsv(
      [
        ['No. Transaksi', 'Tanggal', 'Jam', 'Cabang', 'Kasir', 'Metode Bayar', 'Item', 'Subtotal', 'PPN', 'Total', 'Status'],
        ...rows.map((item) => {
          const paidAt = new Date(item.paidAt)
          return [
            item.id,
            paidAt.toLocaleDateString('id-ID'),
            paidAt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false }),
            item.branch,
            item.cashier,
            PAYMENT_METHOD_RECEIPT_LABELS[item.method],
            summarizeLines(item.lines),
            String(item.subtotal),
            String(item.tax),
            String(item.total),
            TRANSACTION_STATUS_LABELS[item.status],
          ]
        }),
      ],
      `riwayat-transaksi_${startDate}_${endDate}.csv`,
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

        <SummaryStrip
          items={[
            {
              label: (
                <>
                  <span>Total Penjualan</span>
                  <SummaryDot />
                  <span>{periodLabel}</span>
                </>
              ),
              value: formatRupiahWithPrefix(totalSales),
              note: `dari ${count.toLocaleString('id-ID')} transaksi`,
              highlight: true,
            },
            {
              label: 'Transaksi Tercatat',
              value: `${count.toLocaleString('id-ID')} transaksi`,
            },
            {
              label: 'Rata-rata Transaksi',
              value: formatRupiahWithPrefix(count ? Math.round(totalSales / count) : 0),
              note: 'per transaksi',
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
          <FilterDropdown allLabel="Semua Metode" icon="wallet" options={METHOD_OPTIONS} value={method} onChange={resetPage(setMethod)} />
          <FilterDropdown allLabel="Semua Status" icon="circle-dot" options={STATUS_OPTIONS} value={status} onChange={resetPage(setStatus)} />
          <FilterDropdown
            allLabel="Semua Cabang"
            icon="store"
            searchPlaceholder="Cari cabang..."
            options={branchOptions}
            value={branch}
            onChange={resetPage(setBranch)}
          />
          <ToolbarExportButton onClick={() => setIsExportOpen(true)} />
        </ListToolbar>

        {isLoading ? (
          <p className="py-14 text-center text-sm text-[#8f99a7]">Memuat transaksi...</p>
        ) : isError ? (
          <p className="py-14 text-center text-sm text-[#d1293d]">Transaksi gagal dimuat. Silakan coba lagi.</p>
        ) : (
          <TransactionTable rows={rows} onView={setSelected} />
        )}

        <Pagination
          page={currentPage}
          totalPages={totalPages}
          onChange={setPage}
          rangeStart={count ? (currentPage - 1) * PAGE_SIZE + 1 : 0}
          rangeEnd={Math.min(currentPage * PAGE_SIZE, count)}
          totalItems={count}
          itemLabel="transaksi"
        />
      </div>

      <TransactionDetailDrawer transaction={selected} onClose={() => setSelected(null)} />
      <ExportDateRangeModal open={isExportOpen} onClose={() => setIsExportOpen(false)} onExport={handleExport} itemLabel="transaksi" />
    </DashboardLayout>
  )
}
