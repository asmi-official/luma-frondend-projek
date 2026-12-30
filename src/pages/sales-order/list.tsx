import { useQuery } from '@tanstack/react-query'
import { Link2 } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { deliveriesOptions } from '../../api/deliveryOrder'
import { salesOrderDetailOptions, salesOrdersOptions } from '../../api/salesOrder'
import { DeliveriesPanel } from '../../components/delivery-order/DeliveriesPanel'
import { DeliveryDrawer, type OpenDelivery } from '../../components/delivery-order/DeliveryDrawer'
import BranchFilter from '../../components/global/BranchFilter'
import DashboardLayout from '../../components/global/DashboardLayout'
import DetailMissingNotice from '../../components/global/DetailMissingNotice'
import PageHeader from '../../components/global/PageHeader'
import { CreateSalesOrder } from '../../components/sales-order/CreateSalesOrder'
import { SalesOrderDrawer } from '../../components/sales-order/SalesOrderDrawer'
import { SalesOrdersPanel } from '../../components/sales-order/SalesOrdersPanel'
import { SalesOrderTabs, type SalesOrderTab } from '../../components/sales-order/SalesOrderTabs'
import { SALES_ORDER_TAB_PARAM, tabFromParam } from '../../components/sales-order/tabParam'
import { ShopLinkDialog } from '../../components/sales-order/ShopLinkDialog'
import { useActiveBranch } from '../../hooks/useActiveBranch'
import { useDetailView } from '../../hooks/useDetailParam'

/** Bulk orders from the online shop or typed in by the admin, from the supplier's answer until the customer has the goods */
export default function SalesOrders() {
  const { branches, branchId } = useActiveBranch()
  const [params] = useSearchParams()
  const [tab, setTab] = useState<SalesOrderTab>(() => tabFromParam(params.get(SALES_ORDER_TAB_PARAM)))
  const [isLinkOpen, setIsLinkOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [openDelivery, setOpenDelivery] = useState<OpenDelivery | null>(null)
  const { view: selected, setView: setSelected, isMissing, dismissMissing } = useDetailView(salesOrderDetailOptions)

  // Not the list's own total: the badge must not follow the search
  const count = { company_id: branchId ?? undefined, page: 1, limit: 1 }
  const { data: waiting } = useQuery(salesOrdersOptions({ status: 'waiting', ...count }))
  // Only the transfer proofs: the other unpaid orders wait for the customer, not for the supplier
  const { data: checking } = useQuery(salesOrdersOptions({ status: 'checking', ...count }))
  const { data: paid } = useQuery(salesOrdersOptions({ status: 'paid', ...count }))
  // Photos the customers sent, which the supplier still has to look at
  const { data: proofs } = useQuery(deliveriesOptions({ status: 'checking', ...count }))

  const branchFilter = branches.length > 1 && <BranchFilter />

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
          value={tab}
          counts={{ waiting: waiting?.meta.total, confirmed: checking?.meta.total, paid: paid?.meta.total, deliveries: proofs?.meta.total }}
          onChange={setTab}
        />
        {tab === 'deliveries' ? (
          <DeliveriesPanel branchId={branchId} branchFilter={branchFilter} onView={({ id, sales_order }) => setOpenDelivery({ orderId: sales_order.id, deliveryId: id })} />
        ) : (
          <SalesOrdersPanel key={tab} stage={tab} branchId={branchId} branchFilter={branchFilter} onView={setSelected} />
        )}
      </div>

      {selected && (
        <SalesOrderDrawer
          key={selected.id}
          order={selected}
          onClose={() => setSelected(null)}
          onUpdated={setSelected}
          onOpenDelivery={(deliveryId) => {
            setSelected(null)
            setTab('deliveries')
            setOpenDelivery({ orderId: selected.id, deliveryId })
          }}
        />
      )}
      {openDelivery && (
        <DeliveryDrawer
          {...openDelivery}
          onClose={() => setOpenDelivery(null)}
          onOpenOrder={(order) => {
            setOpenDelivery(null)
            setSelected(order)
          }}
        />
      )}
      {isCreating && (
        <CreateSalesOrder
          branches={branches}
          activeBranchId={branchId}
          onClose={() => setIsCreating(false)}
          onCreated={(order) => {
            setIsCreating(false)
            setTab('confirmed')
            setSelected(order)
          }}
        />
      )}
      <ShopLinkDialog open={isLinkOpen} onClose={() => setIsLinkOpen(false)} branches={branches} />
    </DashboardLayout>
  )
}
