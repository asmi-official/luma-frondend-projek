import { CircleAlert, History } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import EmptyState from '../../components/global/EmptyState'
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
import { branchLabel, useActiveBranch, useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useTransactionStore } from '../../store/transactionStore'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { downloadCsv } from '../../utils/csv'
import { PAYMENT_METHOD_LABELS, PAYMENT_METHOD_RECEIPT_LABELS, type PaymentMethod } from '../kasir/types'
import { summarizeLines, TRANSACTION_STATUS_LABELS, type Transaction, type TransactionStatus } from './types'

const PAGE_SIZE = 10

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

/** Start (inclusive) and end (exclusive) of a period as timestamps, and a short label for the summary */
function getPeriodRange(period: Period | null): { start: number; end: number; label: string } {
  const now = new Date()
  const startOfDay = (offsetDays: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays).getTime()
  const tomorrow = startOfDay(1)
  const monthLabel = (date: Date) => date.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })

  switch (period) {
    case 'today':
      return { start: startOfDay(0), end: tomorrow, label: 'Hari ini' }
    case 'last_7_days':
      return { start: startOfDay(-6), end: tomorrow, label: '7 hari terakhir' }
    case 'this_month':
      return { start: new Date(now.getFullYear(), now.getMonth(), 1).getTime(), end: tomorrow, label: monthLabel(now) }
    case 'last_month': {
      const firstDay = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      return { start: firstDay.getTime(), end: new Date(now.getFullYear(), now.getMonth(), 1).getTime(), label: monthLabel(firstDay) }
    }
    case 'last_90_days':
      return { start: startOfDay(-89), end: tomorrow, label: '90 hari terakhir' }
    default:
      return { start: 0, end: Number.POSITIVE_INFINITY, label: 'Semua periode' }
  }
}

export default function TransactionHistory() {
  const navigate = useNavigate()
  const transactions = useTransactionStore((state) => state.transactions)
  const [search, setSearch] = useState('')
  const [period, setPeriod] = useState<Period | null>('this_month')
  const [method, setMethod] = useState<PaymentMethod | null>(null)
  const [status, setStatus] = useState<TransactionStatus | null>(null)
  // The branch is shared with the sidebar: picking one here moves the whole app to it
  const { branches, branchId, setBranchId } = useActiveBranch()
  const [page, setPage] = useBranchPage(branchId)
  const [selected, setSelected] = useState<Transaction | null>(null)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const debouncedSearch = useDebouncedValue(search.trim().toLowerCase())

  const branchOptions: FilterDropdownOption<string>[] = branches.map((branch) => ({
    value: branch.id,
    label: branchLabel(branch),
  }))

  const periodRange = getPeriodRange(period)

  /** Every filter except the period, shared by the table and the export */
  const matchesFilters = (item: Transaction) =>
    (!method || item.method === method) &&
    (!status || item.status === status) &&
    (!branchId || item.branchId === branchId) &&
    (!debouncedSearch || `${item.id} ${item.cashier} ${summarizeLines(item.lines)}`.toLowerCase().includes(debouncedSearch))

  const filtered = transactions.filter((item) => {
    const time = new Date(item.paidAt).getTime()
    return time >= periodRange.start && time < periodRange.end && matchesFilters(item)
  })

  const paid = filtered.filter((item) => item.status === 'paid')
  const totalSales = paid.reduce((sum, item) => sum + item.total, 0)
  const voidCount = filtered.filter((item) => item.status === 'void').length
  const refundCount = filtered.filter((item) => item.status === 'refunded').length

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const resetPage =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value)
      setPage(1)
    }

  const handleExport = async ({ startDate, endDate }: ExportDateRange) => {
    const start = new Date(`${startDate}T00:00:00`).getTime()
    const end = new Date(`${endDate}T00:00:00`).getTime() + 86_400_000
    const rows = transactions.filter((item) => {
      const time = new Date(item.paidAt).getTime()
      return time >= start && time < end && matchesFilters(item)
    })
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

        <div className="flex items-start gap-2.5 rounded-xl border border-[#f5e2b8] bg-[#fff8e8] px-4 py-3 text-xs leading-[1.4] text-[#8a6a35]">
          <CircleAlert size={16} className="mt-px shrink-0 text-[#d97706]" />
          <p>
            <span className="font-semibold text-[#a16207]">Transaksi belum tersimpan ke server.</span> Daftar ini hanya berisi
            pembayaran dari Kasir sejak aplikasi dibuka dan akan hilang saat halaman dimuat ulang. Stok produk dari setiap
            penjualan tetap tersimpan.
          </p>
        </div>

        {transactions.length === 0 ? (
          <div className="rounded-xl border border-[#ebedf1] bg-white">
            <EmptyState
              icon={<History size={24} />}
              title="Belum ada transaksi"
              description="Transaksi yang dibayar di Kasir akan muncul di sini, lengkap dengan item dan metode pembayarannya."
            />
          </div>
        ) : (
          <>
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
                  note: `dari ${paid.length} transaksi lunas`,
                  highlight: true,
                },
                {
                  label: 'Transaksi Tercatat',
                  value: `${filtered.length} transaksi`,
                  note: (
                    <>
                      <span>{voidCount} dibatalkan</span>
                      <SummaryDot />
                      <span>{refundCount} refund</span>
                    </>
                  ),
                },
                {
                  label: 'Rata-rata Transaksi',
                  value: formatRupiahWithPrefix(paid.length ? Math.round(totalSales / paid.length) : 0),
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
              <FilterDropdown allLabel="Semua Metode" icon="wallet" options={METHOD_OPTIONS} value={method} onChange={resetPage(setMethod)} />
              <FilterDropdown allLabel="Semua Status" icon="circle-dot" options={STATUS_OPTIONS} value={status} onChange={resetPage(setStatus)} />
              <FilterDropdown
                allLabel="Semua Cabang"
                icon="store"
                searchPlaceholder="Cari cabang..."
                options={branchOptions}
                value={branchId}
                onChange={setBranchId}
              />
              <ToolbarExportButton onClick={() => setIsExportOpen(true)} />
            </ListToolbar>

            <TransactionTable rows={pageRows} onView={setSelected} />

            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onChange={setPage}
              rangeStart={filtered.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0}
              rangeEnd={Math.min(currentPage * PAGE_SIZE, filtered.length)}
              totalItems={filtered.length}
              itemLabel="transaksi"
            />
          </>
        )}
      </div>

      <TransactionDetailDrawer transaction={selected} onClose={() => setSelected(null)} />
      <ExportDateRangeModal open={isExportOpen} onClose={() => setIsExportOpen(false)} onExport={handleExport} itemLabel="transaksi" />
    </DashboardLayout>
  )
}
