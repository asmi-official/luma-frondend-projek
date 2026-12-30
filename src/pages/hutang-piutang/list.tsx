import { UserRoundCheck } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CustomerDebtDrawer } from '../../components/debts/CustomerDebtDrawer'
import { CustomerPicker } from '../../components/debts/CustomerPicker'
import { DebtsPanel } from '../../components/debts/DebtsPanel'
import DashboardLayout from '../../components/global/DashboardLayout'
import PageHeader from '../../components/global/PageHeader'
import SalesOrderOnlyNote from '../../components/global/SalesOrderOnlyNote'
import SegmentedChoice from '../../components/global/SegmentedChoice'
import { useSupplyChain } from '../../hooks/useSupplyChain'
import { PAYABLE_TYPE, TAB_PARAM } from '../../lib/notificationLink'

type Side = 'piutang' | typeof PAYABLE_TYPE

const SIDES: { value: Side; label: string }[] = [
  { value: 'piutang', label: 'Piutang' },
  { value: PAYABLE_TYPE, label: 'Hutang' },
]

/** Bills with DP or Tempo that are not paid in full: from customers, and to suppliers */
export default function Debts() {
  // In the address, so that a notification can open the bills of the suppliers
  const [params, setParams] = useSearchParams()
  // Customers only owe for Sales Orders
  const hasSales = useSupplyChain()
  const side: Side = hasSales === false || params.get(TAB_PARAM) === PAYABLE_TYPE ? PAYABLE_TYPE : 'piutang'
  const [isPicking, setIsPicking] = useState(false)
  const [phone, setPhone] = useState<string | null>(null)
  const debtSide = side === PAYABLE_TYPE ? 'payables' : 'receivables'

  return (
    <DashboardLayout pageTitle="Hutang Piutang">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        <PageHeader
          title="Hutang Piutang"
          description="Tagihan customer dan supplier yang belum lunas."
          actionLabel={hasSales ? 'Batas Hutang' : undefined}
          actionIcon={<UserRoundCheck size={18} />}
          onAction={() => setIsPicking(true)}
        />
        <div className="w-full sm:max-w-sm">
          <SegmentedChoice
            label="Jenis tagihan"
            options={SIDES.map((option) => ({ ...option, isDisabled: option.value === 'piutang' && hasSales === false }))}
            value={side}
            onChange={(next) => setParams(next === PAYABLE_TYPE ? { [TAB_PARAM]: next } : {}, { replace: true })}
          />
          {hasSales === false && <SalesOrderOnlyNote choice="Piutang" />}
        </div>
        {hasSales !== null && <DebtsPanel key={debtSide} side={debtSide} />}
      </div>
      {isPicking && <CustomerPicker onPick={(customer) => setPhone(customer.phone)} onClose={() => setIsPicking(false)} />}
      {phone && <CustomerDebtDrawer phone={phone} onClose={() => setPhone(null)} />}
    </DashboardLayout>
  )
}
