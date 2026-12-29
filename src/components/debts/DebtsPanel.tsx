import { Scale } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { debtsOptions, type Debt, type DebtSide } from '../../api/debt'
import { useAccess } from '../../hooks/useAccess'
import { useActiveBranch, useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import { DETAIL_PARAM } from '../../lib/notificationLink'
import { formatRupiahWithPrefix } from '../../utils/currency'
import BranchFilter from '../global/BranchFilter'
import EmptyState from '../global/EmptyState'
import InfoNote from '../global/InfoNote'
import ListToolbar, { ToolbarSearch } from '../global/ListToolbar'
import Pagination from '../global/Pagination'
import SummaryStrip from '../global/SummaryStrip'
import { CustomerDebtDrawer } from './CustomerDebtDrawer'
import { DebtList } from './DebtList'

const TEXT: Record<DebtSide, { total: string; search: string; empty: string; hint: string }> = {
  receivables: {
    total: 'Total piutang',
    search: 'Cari customer atau nomor SO...',
    empty: 'Tidak ada piutang',
    hint: 'Sales Order dengan DP atau Tempo yang sudah berjalan dan belum lunas muncul di sini.',
  },
  payables: {
    total: 'Total hutang',
    search: 'Cari supplier atau nomor PO...',
    empty: 'Tidak ada hutang',
    hint: 'Purchase Order yang belum lunas muncul di sini sampai semuanya dibayar.',
  },
}

/** One side of the open bills: what customers owe, or what is owed to suppliers */
export function DebtsPanel({ side }: { side: DebtSide }) {
  const text = TEXT[side]
  const pageSize = usePageSize()
  const navigate = useNavigate()
  const { menus } = useAccess()
  const { branches, branchId } = useActiveBranch()
  const [page, setPage] = useBranchPage(branchId)
  const [search, setSearch] = useState('')
  const [phone, setPhone] = useState<string | null>(null)
  const keyword = useDebouncedValue(search.trim())
  const { data, isLoading, isError, more } = usePagedQuery(
    (page) => debtsOptions({ side, search: keyword || undefined, company_id: branchId ?? undefined, page, limit: pageSize }),
    page,
  )
  const debts = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = debts.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  // A supplier's bill is paid in its Purchase Order
  const openOrder = ({ id }: Debt) => navigate(`${routeByLabel['Purchase Order']}?${DETAIL_PARAM}=${id}`)
  const onView = side === 'receivables' ? (debt: Debt) => setPhone(debt.phone) : canOpenMenu(menus, 'Purchase Order') ? openOrder : undefined

  let message: ReactNode = null
  if (isLoading) message = <p className="py-14 text-center text-sm text-[#6a7789]">Memuat tagihan...</p>
  else if (isError) message = <p className="py-14 text-center text-sm text-[#d1293d]">Tagihan gagal dimuat. Silakan coba lagi.</p>
  else if (debts.length === 0) {
    message = keyword ? <p className="py-14 text-center text-sm text-[#6a7789]">Tidak ada tagihan yang cocok</p> : <EmptyState icon={<Scale size={24} />} title={text.empty} description={text.hint} />
  }

  const overdue = data?.summary.overdue ?? 0
  return (
    <>
      <SummaryStrip
        items={[
          { label: text.total, value: formatRupiahWithPrefix(data?.summary.total ?? 0) },
          { label: 'Sudah telat', value: <span className={overdue > 0 ? 'text-[#c83e50]' : undefined}>{formatRupiahWithPrefix(overdue)}</span> },
        ]}
      />
      {side === 'payables' && <InfoNote title="Kamu yang diingatkan">Lewat tombol lonceng dan WhatsApp Owner, 3 hari sebelum dan di hari jatuh tempo.</InfoNote>}
      <ListToolbar
        search={
          <ToolbarSearch
            value={search}
            onChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            placeholder={text.search}
          />
        }
      >
        {branches.length > 1 && <BranchFilter />}
      </ListToolbar>
      <DebtList side={side} debts={debts} message={message} onView={onView} />
      <Pagination
        page={currentPage}
        totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
        onChange={setPage}
        rangeStart={rangeStart}
        rangeEnd={rangeStart === 0 ? 0 : rangeStart + debts.length - 1}
        totalItems={data?.meta.total ?? 0}
        itemLabel="tagihan"
        more={more}
      />
      {phone && <CustomerDebtDrawer phone={phone} onClose={() => setPhone(null)} />}
    </>
  )
}
