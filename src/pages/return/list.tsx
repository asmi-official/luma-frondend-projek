import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DashboardLayout from '../../components/global/DashboardLayout'
import PageHeader from '../../components/global/PageHeader'
import SegmentedChoice from '../../components/global/SegmentedChoice'
import { PurchaseReturns } from '../../components/purchase-return/PurchaseReturns'
import { SalesReturns } from '../../components/return/SalesReturns'
import { PURCHASE_TYPE, RETURN_TYPE_PARAM } from '../../lib/notificationLink'

type ReturnType = 'penjualan' | typeof PURCHASE_TYPE

const TYPES: { value: ReturnType; label: string }[] = [
  { value: 'penjualan', label: 'Penjualan (SO)' },
  { value: PURCHASE_TYPE, label: 'Pembelian (PO)' },
]

/** What goes back between the business and its customers or suppliers, once both agreed */
export default function ReturnOrders() {
  // In the address, so that a link can open a purchase return
  const [params, setParams] = useSearchParams()
  const isPurchase = params.get(RETURN_TYPE_PARAM) === PURCHASE_TYPE
  const [isCreating, setIsCreating] = useState(false)
  const Returns = isPurchase ? PurchaseReturns : SalesReturns

  return (
    <DashboardLayout pageTitle="Return">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        <PageHeader title="Return" description="Barang rusak atau tidak bisa dikirim, disetujui kedua pihak." actionLabel="Buat Return" onAction={() => setIsCreating(true)} />
        <div className="w-full sm:max-w-sm">
          <SegmentedChoice
            label="Jenis return"
            options={TYPES}
            value={isPurchase ? PURCHASE_TYPE : 'penjualan'}
            onChange={(type) => setParams(type === PURCHASE_TYPE ? { [RETURN_TYPE_PARAM]: type } : {}, { replace: true })}
          />
        </div>
        <Returns isCreating={isCreating} onCloseCreate={() => setIsCreating(false)} />
      </div>
    </DashboardLayout>
  )
}
