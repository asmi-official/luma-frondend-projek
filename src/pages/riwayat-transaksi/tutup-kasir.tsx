import { LockKeyhole } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { cashierShiftDetailOptions, cashierShiftsOptions, type CashierShift } from '../../api/cashierShift'
import BranchFilter from '../../components/global/BranchFilter'
import DashboardLayout from '../../components/global/DashboardLayout'
import DetailMissingNotice from '../../components/global/DetailMissingNotice'
import EmptyState from '../../components/global/EmptyState'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import { HistoryTabs } from '../../components/riwayat-transaksi/HistoryTabs'
import CloseShiftDialog from '../../components/tutup-kasir/CloseShiftDialog'
import ShiftDetailDialog from '../../components/tutup-kasir/ShiftDetailDialog'
import ShiftTable from '../../components/tutup-kasir/ShiftTable'
import { useActiveBranch, useBranchPage } from '../../hooks/useActiveBranch'
import { useDetailView } from '../../hooks/useDetailParam'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'
import ShoppingCartIcon from '../../icon/ShoppingCartIcon'

/** Cash report of every cashier shift, to check the drawer at a change of shift or at the end of the day */
export default function CashierShiftHistory() {
  const navigate = useNavigate()
  const pageSize = usePageSize()
  const { branches, branchId } = useActiveBranch()
  const [page, setPage] = useBranchPage(branchId)
  const { view: selected, setView: setSelected, isMissing, dismissMissing } = useDetailView(cashierShiftDetailOptions)
  const [closing, setClosing] = useState<CashierShift | null>(null)

  const { data, isLoading, isError, more } = usePagedQuery(
    (page) => cashierShiftsOptions({ company_id: branchId ?? undefined, page, limit: pageSize }),
    page,
  )
  const shifts = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = shifts.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  let listMessage: ReactNode = null
  if (isLoading) {
    listMessage = <p className="py-14 text-center text-sm text-[#8f99a7]">Memuat laporan kasir...</p>
  } else if (isError) {
    listMessage = <p className="py-14 text-center text-sm text-[#d1293d]">Laporan kasir gagal dimuat. Silakan coba lagi.</p>
  } else if (shifts.length === 0) {
    listMessage = (
      <EmptyState
        icon={<LockKeyhole size={24} />}
        title="Belum ada laporan kasir"
        description="Setiap kali kasir dibuka dan ditutup, hitungan uang di lacinya muncul di sini."
      />
    )
  }

  return (
    <DashboardLayout pageTitle="Riwayat Transaksi">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        <PageHeader
          title="Riwayat Transaksi"
          description="Cocokkan uang di laci dengan penjualan tunai setiap kali kasir ditutup."
          actionLabel="Buka Kasir"
          actionIcon={<ShoppingCartIcon size={18} className="text-[#fdfeff]" />}
          onAction={() => navigate('/kasir')}
        />
        <HistoryTabs />
        {isMissing && <DetailMissingNotice onClose={dismissMissing} />}
        {branches.length > 1 && (
          <div className="flex w-full">
            <BranchFilter />
          </div>
        )}

        <ShiftTable rows={shifts} message={listMessage} onView={setSelected} />

        <Pagination
          page={currentPage}
          totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
          onChange={setPage}
          rangeStart={rangeStart}
          rangeEnd={rangeStart === 0 ? 0 : rangeStart + shifts.length - 1}
          totalItems={data?.meta.total ?? 0}
          itemLabel="laporan"
          more={more}
        />
      </div>

      {selected && (
        <ShiftDetailDialog
          shift={selected}
          onClose={() => setSelected(null)}
          onCloseShift={() => {
            setClosing(selected)
            setSelected(null)
          }}
        />
      )}
      {closing && <CloseShiftDialog shift={closing} onClose={() => setClosing(null)} />}
    </DashboardLayout>
  )
}
