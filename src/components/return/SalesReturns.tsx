import { returnOrderDetailOptions, returnOrdersOptions, type ReturnOrder } from '../../api/returnOrder'
import { CreateReturn } from './CreateReturn'
import { ReturnDrawer } from './ReturnDrawer'
import type { ReturnRow } from './ReturnList'
import { describeResolution, describeReturnItems, returnStatusOf } from './returnStatus'
import { ReturnsPanel } from './ReturnsPanel'

const toRow = (order: ReturnOrder): ReturnRow => ({
  id: order.id,
  return_no: order.return_no,
  party: order.sales_order.buyer_name,
  source_no: order.delivery_order?.do_no ?? order.sales_order.so_no,
  goods: describeReturnItems(order),
  resolution: describeResolution(order),
  created_at: order.created_at,
  branch: order.company?.company_name ?? '-',
  status: returnStatusOf(order),
})

/** Damaged goods and orders that can not be fulfilled, of customers */
export function SalesReturns({ isCreating, onCloseCreate }: { isCreating: boolean; onCloseCreate: () => void }) {
  return (
    <ReturnsPanel
      listOptions={returnOrdersOptions}
      detailOptions={returnOrderDetailOptions}
      toRow={toRow}
      partyLabel="Customer"
      searchPlaceholder="Cari nomor return, DO, SO, atau customer..."
      emptyText="Kalau ada barang yang rusak atau tidak bisa dikirim ke customer, tekan Buat Return."
      renderDetail={(order, onClose) => <ReturnDrawer key={order.id} picked={order} onClose={onClose} />}
      renderCreate={
        isCreating
          ? (companyId, onCreated) => (
              <CreateReturn
                companyId={companyId}
                onClose={onCloseCreate}
                onCreated={(order) => {
                  onCloseCreate()
                  onCreated(order)
                }}
              />
            )
          : null
      }
    />
  )
}
