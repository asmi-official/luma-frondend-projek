import { purchaseReturnDetailOptions, purchaseReturnsOptions, type PurchaseReturn } from '../../api/purchaseReturn'
import type { ReturnRow } from '../return/ReturnList'
import { describeResolution } from '../return/returnStatus'
import { ReturnsPanel } from '../return/ReturnsPanel'
import { CreatePurchaseReturn } from './CreatePurchaseReturn'
import { PurchaseReturnDrawer } from './PurchaseReturnDrawer'
import { describeReturned, purchaseReturnStatusOf } from './purchaseReturnStatus'

const toRow = (order: PurchaseReturn): ReturnRow => ({
  id: order.id,
  return_no: order.return_no,
  party: order.purchase_order.supplier_name,
  source_no: order.purchase_order.po_no,
  goods: describeReturned(order),
  resolution: describeResolution(order),
  created_at: order.created_at,
  branch: order.company?.company_name ?? '-',
  status: purchaseReturnStatusOf(order),
})

/** Damaged goods that go back to a supplier */
export function PurchaseReturns({ isCreating, onCloseCreate }: { isCreating: boolean; onCloseCreate: () => void }) {
  return (
    <ReturnsPanel
      listOptions={purchaseReturnsOptions}
      detailOptions={purchaseReturnDetailOptions}
      toRow={toRow}
      partyLabel="Supplier"
      searchPlaceholder="Cari nomor return, PO, atau supplier..."
      emptyText="Kalau ada barang rusak dari PO yang sudah diterima, tekan Buat Return."
      renderDetail={(order, onClose) => <PurchaseReturnDrawer key={order.id} picked={order} onClose={onClose} />}
      renderCreate={
        isCreating
          ? (companyId, onCreated) => (
              <CreatePurchaseReturn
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
