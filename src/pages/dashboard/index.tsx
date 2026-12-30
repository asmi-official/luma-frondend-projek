import { LayoutGrid } from 'lucide-react'
import { useState } from 'react'
import { useProfile } from '../../api/auth'
import { useDashboard } from '../../api/dashboard'
import { DashboardContent } from '../../components/dashboard/DashboardContent'
import { periodPhrase } from '../../components/dashboard/dashboardText'
import StartGuideCard from '../../components/dashboard/StartGuideCard'
import DashboardLayout from '../../components/global/DashboardLayout'
import EmptyState from '../../components/global/EmptyState'
import PeriodDropdown from '../../components/global/PeriodDropdown'
import { useAccess } from '../../hooks/useAccess'
import { useActiveBranch } from '../../hooks/useActiveBranch'
import { getApiErrorMessage } from '../../lib/apiError'
import { canOpenMenu } from '../../lib/menuAccess'
import SegmentedChoice from '../../components/global/SegmentedChoice'
import { SupplyContent } from '../../components/dashboard/supply/SupplyContent'
import { useSupplyDashboard } from '../../api/supplyDashboard'
import { useBranchSelling } from '../../api/businessType'
import type { PeriodSelection } from '../../utils/period'

type Tab = 'sales' | 'supply'

const TABS: { value: Tab; label: string }[] = [
  { value: 'sales', label: 'Penjualan' },
  { value: 'supply', label: 'Supply Chain' },
]

function greeting(hour: number) {
  if (hour < 11) return 'Selamat pagi'
  if (hour < 15) return 'Selamat siang'
  if (hour < 18) return 'Selamat sore'
  return 'Selamat malam'
}

export default function Dashboard() {
  const [period, setPeriod] = useState<PeriodSelection>({ key: '7d' })
  const { data: profile } = useProfile()
  const firstName = profile?.data.full_name?.split(' ')[0] ?? ''
  const { isLoading: isAccessLoading, isOwner, menus } = useAccess()
  // Sales and profit are for the Owner and for employees who manage branches; the backend refuses others as well
  const canSeeFigures = !isAccessLoading && canOpenMenu(menus, 'Cabang')
  const { branchId, status, activeBranch } = useActiveBranch()
  // A branch without Kasir starts at its orders and bills; every tab stays one tap away
  const isSupplyOnly = useBranchSelling(activeBranch?.business_type_id)?.direct === false
  const [picked, setPicked] = useState<Tab | null>(null)
  const tab = picked ?? (isSupplyOnly ? 'supply' : 'sales')
  const scope = { period, branchId }
  const { data: dashboard, error } = useDashboard(scope, canSeeFigures && tab === 'sales' && status === 'success')
  const { data: supply, error: supplyError } = useSupplyDashboard(scope, canSeeFigures && tab === 'supply' && status === 'success')

  const shownError = tab === 'supply' ? supplyError : error

  return (
    <DashboardLayout pageTitle="Dashboard">
      <div className="flex w-full flex-col gap-4 px-4 pt-4 pb-8 sm:gap-6 sm:px-7 sm:pt-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h1 className="text-xl leading-[1.5] font-bold text-[#20242d] sm:text-[22px]">
              {greeting(new Date().getHours())}
              {firstName && `, ${firstName}`} 👋
            </h1>
            {canSeeFigures && (
              <p className="text-sm leading-[1.5] text-[#8f99a7]">{tab === 'supply' ? 'Pesanan, belanja, dan tagihan Anda per hari ini' : `Berikut perkembangan bisnis Anda dalam ${periodPhrase(period)}`}</p>
            )}
          </div>
          {canSeeFigures && (
            <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:w-auto sm:justify-end">
              <SegmentedChoice label="Bagian dashboard" options={TABS} value={tab} onChange={setPicked} />
              {tab === 'sales' && <PeriodDropdown value={period} onChange={setPeriod} />}
            </div>
          )}
        </div>

        {isOwner && <StartGuideCard />}

        {tab === 'supply' && supply ? (
          <SupplyContent data={supply} period={period} onPeriodChange={setPeriod} />
        ) : tab === 'sales' && dashboard ? (
          // Another period or branch starts with its popups closed
          <DashboardContent key={JSON.stringify(scope)} dashboard={dashboard} scope={scope} />
        ) : canSeeFigures || isAccessLoading ? (
          <p className="py-16 text-center text-sm text-[#8f99a7]">
            {shownError ? getApiErrorMessage(shownError) : status === 'error' ? 'Daftar cabang gagal dimuat. Coba muat ulang halaman ini.' : 'Memuat...'}
          </p>
        ) : (
          <EmptyState
            icon={<LayoutGrid size={22} />}
            title="Selamat bekerja"
            description="Buka menu yang Anda perlukan di samping. Angka penjualan hanya tampil untuk Owner dan karyawan yang punya menu Cabang."
          />
        )}
      </div>
    </DashboardLayout>
  )
}
