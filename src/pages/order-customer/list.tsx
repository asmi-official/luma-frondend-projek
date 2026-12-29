import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ClipboardList } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { customerOrdersOptions, setOrderDelivered, type OrderState } from '../../api/customerOrderQueue'
import { TRANSACTIONS_QUERY_KEY } from '../../api/transaction'
import BranchFilter from '../../components/global/BranchFilter'
import DashboardLayout from '../../components/global/DashboardLayout'
import EmptyState from '../../components/global/EmptyState'
import ListToolbar, { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import { DoneOrderList } from '../../components/order-customer/DoneOrderList'
import { OpenOrderCard } from '../../components/order-customer/OpenOrderCard'
import { OrderTabs } from '../../components/order-customer/OrderTabs'
import { TransactionDetailDrawer } from '../../components/riwayat-transaksi/TransactionDetailDrawer'
import { useActiveBranch, useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useNow } from '../../hooks/useNow'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Transaction } from '../riwayat-transaksi/types'

const EMPTY_TEXT: Record<OrderState, { title: string; description: string }> = {
  open: { title: 'Semua pesanan sudah dikirim', description: 'Pesanan QR dan SO yang sudah dibayar pelanggan muncul di sini dengan sendirinya.' },
  done: { title: 'Belum ada history', description: 'Pesanan yang sudah dikirim ke pelanggan akan tersimpan di sini.' },
}

/** Orders customers placed from the QR menu: what still has to be brought, and what is done */
export default function CustomerOrders() {
  const queryClient = useQueryClient()
  const pageSize = usePageSize()
  const { branches, branchId } = useActiveBranch()
  const [page, setPage] = useBranchPage(branchId)
  const [tab, setTab] = useState<OrderState>('open')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Transaction | null>(null)
  const now = useNow()
  const debouncedSearch = useDebouncedValue(search.trim())

  const company_id = branchId ?? undefined
  const { data, isLoading, isError, more } = usePagedQuery(
    (page) => customerOrdersOptions({ order_state: tab, search: debouncedSearch || undefined, company_id, page, limit: pageSize }),
    page,
  )
  // Not the list's own total: the badge must not follow the search
  const { data: open } = useQuery(customerOrdersOptions({ order_state: 'open', company_id, page: 1, limit: 1 }))
  const delivery = useMutation({
    mutationFn: setOrderDelivered,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY }),
  })

  const orders = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = orders.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  let message: ReactNode = null
  if (isLoading) {
    message = <p className="py-14 text-center text-sm text-[#8f99a7]">Memuat pesanan...</p>
  } else if (isError) {
    message = <p className="py-14 text-center text-sm text-[#d1293d]">Pesanan gagal dimuat. Silakan coba lagi.</p>
  } else if (orders.length === 0) {
    message = debouncedSearch ? (
      <p className="py-14 text-center text-sm text-[#8f99a7]">Tidak ada pesanan yang cocok</p>
    ) : (
      <EmptyState icon={<ClipboardList size={24} />} {...EMPTY_TEXT[tab]} />
    )
  }

  return (
    <DashboardLayout pageTitle="Order Customer">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        <PageHeader title="Order Customer" description="Pesanan QR (eceran) dan SO (partai) yang sudah dibayar. Tekan Sudah Dikirim setelah pesanannya sampai ke pelanggan." />
        <OrderTabs
          value={tab}
          openCount={open?.meta.total ?? 0}
          onChange={(next) => {
            setTab(next)
            setPage(1)
          }}
        />
        <ListToolbar
          search={
            <ToolbarSearch
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari nomor, nama, atau produk..."
            />
          }
        >
          {branches.length > 1 && <BranchFilter />}
        </ListToolbar>

        {delivery.isError && (
          <p role="alert" className="rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3 text-xs text-[#a72131]">
            {getApiErrorMessage(delivery.error)}
          </p>
        )}

        {tab === 'done' ? (
          <DoneOrderList orders={orders} message={message} onView={setSelected} onUndo={({ id }) => delivery.mutate({ id, delivered: false })} />
        ) : message ? (
          <div className="rounded-xl border border-[#ebedf1] bg-white">{message}</div>
        ) : (
          <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {orders.map((order) => (
              <OpenOrderCard
                key={order.id}
                order={order}
                now={now}
                showBranch={!branchId && branches.length > 1}
                isSaving={delivery.isPending && delivery.variables.id === order.id}
                onView={() => setSelected(order)}
                onDelivered={() => delivery.mutate({ id: order.id, delivered: true })}
              />
            ))}
          </div>
        )}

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
      </div>

      <TransactionDetailDrawer transaction={selected} onClose={() => setSelected(null)} onUpdated={setSelected} />
    </DashboardLayout>
  )
}
