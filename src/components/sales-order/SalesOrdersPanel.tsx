import { FileText } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { salesOrdersOptions, type SalesOrder, type SalesOrderStage } from '../../api/salesOrder'
import { useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'
import EmptyState from '../global/EmptyState'
import ListToolbar, { ToolbarSearch } from '../global/ListToolbar'
import Pagination from '../global/Pagination'
import { SalesOrderList } from './SalesOrderList'

const EMPTY_TEXT: Record<SalesOrderStage, { title: string; description: string }> = {
  waiting: { title: 'Tidak ada pesanan yang menunggu', description: 'Kirim Link Toko ke pelanggan. Pesanan mereka muncul di sini dengan sendirinya.' },
  confirmed: { title: 'Tidak ada pesanan yang belum dibayar', description: 'Pesanan yang Anda terima menunggu pembayaran atau persetujuan pembeli di sini.' },
  paid: { title: 'Tidak ada pesanan yang dikerjakan', description: 'Pesanan yang sudah lunas, DP-nya masuk, atau tempo-nya disetujui muncul di sini sampai semua barangnya diterima customer.' },
  history: { title: 'Belum ada history', description: 'Pesanan yang selesai, ditolak, atau dibatalkan akan tersimpan di sini.' },
}

type SalesOrdersPanelProps = { stage: SalesOrderStage; branchId: string | null; branchFilter: ReactNode; onView: (order: SalesOrder) => void }

/** The orders of one step. The page gives it a key per step, so each starts at page 1 */
export function SalesOrdersPanel({ stage, branchId, branchFilter, onView }: SalesOrdersPanelProps) {
  const pageSize = usePageSize()
  const [page, setPage] = useBranchPage(branchId)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search.trim())
  const { data, isLoading, isError, more } = usePagedQuery(
    (page) => salesOrdersOptions({ status: stage, search: debouncedSearch || undefined, company_id: branchId ?? undefined, page, limit: pageSize }),
    page,
  )
  const orders = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = orders.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  let message: ReactNode = null
  if (isLoading) {
    message = <p className="py-14 text-center text-sm text-[#6a7789]">Memuat pesanan...</p>
  } else if (isError) {
    message = <p className="py-14 text-center text-sm text-[#d1293d]">Pesanan gagal dimuat. Silakan coba lagi.</p>
  } else if (orders.length === 0) {
    message = debouncedSearch ? <p className="py-14 text-center text-sm text-[#6a7789]">Tidak ada pesanan yang cocok</p> : <EmptyState icon={<FileText size={24} />} {...EMPTY_TEXT[stage]} />
  }

  return (
    <>
      <ListToolbar
        search={
          <ToolbarSearch
            value={search}
            onChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            placeholder="Cari nomor, pembeli, atau nomor PO..."
          />
        }
      >
        {branchFilter}
      </ListToolbar>
      <SalesOrderList orders={orders} message={message} onView={onView} />
      <Pagination
        page={currentPage}
        totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
        onChange={setPage}
        rangeStart={rangeStart}
        rangeEnd={rangeStart === 0 ? 0 : rangeStart + orders.length - 1}
        totalItems={data?.meta.total ?? 0}
        itemLabel="pesanan"
        more={more}
      />
    </>
  )
}
