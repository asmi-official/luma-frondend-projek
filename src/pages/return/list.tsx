import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DashboardLayout from '../../components/global/DashboardLayout'
import PageHeader from '../../components/global/PageHeader'
import SalesOrderOnlyNote from '../../components/global/SalesOrderOnlyNote'
import SegmentedChoice from '../../components/global/SegmentedChoice'
import { PurchaseReturns } from '../../components/purchase-return/PurchaseReturns'
import { SalesReturns } from '../../components/return/SalesReturns'
import { useSupplyChain } from '../../hooks/useSupplyChain'
import { DETAIL_PARAM, PURCHASE_TYPE, TAB_PARAM } from '../../lib/notificationLink'

type ReturnType = 'penjualan' | typeof PURCHASE_TYPE

const TYPES: { value: ReturnType; label: string }[] = [
  { value: 'penjualan', label: 'Penjualan (SO)' },
  { value: PURCHASE_TYPE, label: 'Pembelian (PO)' },
]

/** What goes back between the business and its customers or suppliers, once both agreed */
export default function ReturnOrders() {
  // In the address, so that a link can open a purchase return
  const [params, setParams] = useSearchParams()
  const hasSales = useSupplyChain()
  // A link without a tab opens a sales return, which can be from before the branch changed its business type
  const isPurchase = params.get(TAB_PARAM) === PURCHASE_TYPE || (hasSales === false && !params.has(DETAIL_PARAM))
  const [isCreating, setIsCreating] = useState(false)
  const Returns = isPurchase ? PurchaseReturns : SalesReturns

  return (
    <DashboardLayout pageTitle="Return">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        <PageHeader title="Return" description="Barang rusak atau tidak bisa dikirim, disetujui kedua pihak." actionLabel="Buat Return" onAction={() => setIsCreating(true)} />
        <div className="w-full sm:max-w-sm">
          <SegmentedChoice
            label="Jenis return"
            options={TYPES.map((type) => ({ ...type, isDisabled: type.value === 'penjualan' && hasSales === false }))}
            value={isPurchase ? PURCHASE_TYPE : 'penjualan'}
            onChange={(type) => setParams(type === PURCHASE_TYPE ? { [TAB_PARAM]: type } : {}, { replace: true })}
          />
          {hasSales === false && <SalesOrderOnlyNote choice="Penjualan (SO)" />}
        </div>
        {hasSales !== null && <Returns isCreating={isCreating} onCloseCreate={() => setIsCreating(false)} />}
      </div>
    </DashboardLayout>
  )
}
