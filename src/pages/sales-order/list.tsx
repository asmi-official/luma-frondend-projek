import { useQuery, useQueryClient } from '@tanstack/react-query'
import { FileText, Link2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { deliveriesOptions } from '../../api/deliveryOrder'
import { salesOrderDetailOptions, salesOrdersOptions, type SalesOrderStage } from '../../api/salesOrder'
import { DeliveriesPanel } from '../../components/delivery-order/DeliveriesPanel'
import { DeliveryDrawer } from '../../components/delivery-order/DeliveryDrawer'
import BranchFilter from '../../components/global/BranchFilter'
import DashboardLayout from '../../components/global/DashboardLayout'
import DetailMissingNotice from '../../components/global/DetailMissingNotice'
import EmptyState from '../../components/global/EmptyState'
import ListToolbar, { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import { CreateSalesOrder } from '../../components/sales-order/CreateSalesOrder'
import { SalesOrderDrawer } from '../../components/sales-order/SalesOrderDrawer'
import { SalesOrderList } from '../../components/sales-order/SalesOrderList'
import { SalesOrderTabs, type SalesOrderTab } from '../../components/sales-order/SalesOrderTabs'
import { ShopLinkDialog } from '../../components/sales-order/ShopLinkDialog'
import { useActiveBranch, useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useDetailView } from '../../hooks/useDetailParam'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'

const EMPTY_TEXT: Record<SalesOrderStage, { title: string; description: string }> = {
  waiting: { title: 'Tidak ada pesanan yang menunggu', description: 'Kirim Link Toko ke pelanggan. Pesanan mereka muncul di sini dengan sendirinya.' },
  confirmed: { title: 'Tidak ada pesanan yang belum dibayar', description: 'Pesanan yang Anda terima menunggu pembayaran atau persetujuan pembeli di sini.' },
  paid: { title: 'Tidak ada pesanan yang dikerjakan', description: 'Pesanan yang sudah lunas, DP-nya masuk, atau tempo-nya disetujui muncul di sini sampai semua barangnya diterima customer.' },
  history: { title: 'Belum ada history', description: 'Pesanan yang selesai, ditolak, atau dibatalkan akan tersimpan di sini.' },
}

/** Bulk orders from the online shop or typed in by the admin, from the supplier's answer until they are sent */
export default function SalesOrders() {
  const queryClient = useQueryClient()
  const pageSize = usePageSize()
  const { branches, branchId } = useActiveBranch()
  const [page, setPage] = useBranchPage(branchId)
  const [status, setStatus] = useState<SalesOrderTab>('waiting')
  const [search, setSearch] = useState('')
  /** Of the selected order; shows the delivery instead of the order */
  const [deliveryId, setDeliveryId] = useState<string | null>(null)
  const [isLinkOpen, setIsLinkOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const { view: selected, setView: setSelected, isMissing, dismissMissing } = useDetailView(salesOrderDetailOptions)
  const debouncedSearch = useDebouncedValue(search.trim())

  const company_id = branchId ?? undefined
  const { data, isLoading, isError, more } = usePagedQuery(
    (page) => ({ ...salesOrdersOptions({ status: status === 'deliveries' ? 'paid' : status, search: debouncedSearch || undefined, company_id, page, limit: pageSize }), enabled: status !== 'deliveries' }),
    page,
  )
  // Not the list's own total: the badge must not follow the search
  const { data: waiting } = useQuery(salesOrdersOptions({ status: 'waiting', company_id, page: 1, limit: 1 }))
  // Only the transfer proofs: the other unpaid orders wait for the customer, not for the supplier
  const { data: checking } = useQuery(salesOrdersOptions({ status: 'checking', company_id, page: 1, limit: 1 }))
  const { data: paid } = useQuery(salesOrdersOptions({ status: 'paid', company_id, page: 1, limit: 1 }))

  // Photos the customers sent, which the supplier still has to look at
  const { data: toCheck } = useQuery(deliveriesOptions({ status: 'checking', company_id, page: 1, limit: 1 }))

  const orders = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = orders.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  let message: ReactNode = null
  if (isLoading) {
    message = <p className="py-14 text-center text-sm text-[#6a7789]">Memuat pesanan...</p>
  } else if (isError) {
    message = <p className="py-14 text-center text-sm text-[#d1293d]">Pesanan gagal dimuat. Silakan coba lagi.</p>
  } else if (orders.length === 0) {
    message = debouncedSearch ? (
      <p className="py-14 text-center text-sm text-[#6a7789]">Tidak ada pesanan yang cocok</p>
    ) : (
      <EmptyState icon={<FileText size={24} />} {...EMPTY_TEXT[status === 'deliveries' ? 'paid' : status]} />
    )
  }

  return (
    <DashboardLayout pageTitle="Sales Order">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        <PageHeader
          title="Sales Order"
          description="Pesanan partai, dari masuk sampai dikirim."
          actionLabel="Buat SO"
          onAction={() => setIsCreating(true)}
        >
          <button
            type="button"
            onClick={() => setIsLinkOpen(true)}
            aria-label="Link Toko"
            title="Link Toko"
            className="flex size-10 items-center justify-center gap-2 rounded-lg border border-[#4e5bd6] bg-white text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc] md:w-auto md:px-4"
          >
            <Link2 size={18} />
            <span className="hidden md:inline">Link Toko</span>
          </button>
        </PageHeader>
        {isMissing && <DetailMissingNotice onClose={dismissMissing} />}
        <SalesOrderTabs
          value={status}
          counts={{ waiting: waiting?.meta.total, confirmed: checking?.meta.total, paid: paid?.meta.total, deliveries: toCheck?.meta.total }}
          onChange={(next) => {
            setStatus(next)
            setPage(1)
          }}
        />
        {status === 'deliveries' ? (
          <DeliveriesPanel branchId={branchId} branchFilter={branches.length > 1 && <BranchFilter />} onView={async ({ id, order }) => {
              setSelected(await queryClient.fetchQuery(salesOrderDetailOptions(order.id)))
              setDeliveryId(id)
            }} />
        ) : (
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
          {branches.length > 1 && <BranchFilter />}
        </ListToolbar>
        <SalesOrderList orders={orders} message={message} onView={setSelected} />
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
        )}
      </div>

      {selected && !deliveryId && (
        <SalesOrderDrawer
          key={selected.id}
          order={selected}
          onClose={() => setSelected(null)}
          onUpdated={setSelected}
          onOpenDelivery={(id) => {
            setStatus('deliveries')
            setDeliveryId(id)
          }}
        />
      )}
      {selected && deliveryId && (
        <DeliveryDrawer
          order={selected}
          deliveryId={deliveryId}
          onClose={() => {
            setSelected(null)
            setDeliveryId(null)
          }}
          onUpdated={setSelected}
          onOpenOrder={() => setDeliveryId(null)}
        />
      )}
      {isCreating && (
        <CreateSalesOrder
          branches={branches}
          activeBranchId={branchId}
          onClose={() => setIsCreating(false)}
          onCreated={(order) => {
            setIsCreating(false)
            setStatus('confirmed')
            setPage(1)
            setSelected(order)
          }}
        />
      )}
      <ShopLinkDialog open={isLinkOpen} onClose={() => setIsLinkOpen(false)} branches={branches} />
    </DashboardLayout>
  )
}
