import { RefreshCw } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAudienceAccounts, useRefreshAudience } from '../../api/marketingAudience'
import BranchPage from '../../components/global/BranchPage'
import PageHeader from '../../components/global/PageHeader'
import { SuccessToast } from '../../components/global/SuccessToast'
import AudienceNotice from '../../components/pemasaran/audiens/AudienceNotice'
import AudiencePosts from '../../components/pemasaran/audiens/AudiencePosts'
import AudienceSummary from '../../components/pemasaran/audiens/AudienceSummary'
import DemographicCards from '../../components/pemasaran/audiens/DemographicCards'
import MarketingEmptyCard from '../../components/pemasaran/MarketingEmptyCard'
import PlatformMark from '../../components/pemasaran/PlatformMark'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import { getApiErrorMessage } from '../../lib/apiError'
import type { AudienceAccount } from './types'

const formatUpdatedAt = (iso: string) =>
  `${new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })} WIB`

export default function AudiencePage() {
  return <BranchPage pageTitle="Audiens">{(branch) => <AudienceContent branchId={branch.id} />}</BranchPage>
}

function AccountTabs({ accounts, activeId, onPick }: { accounts: AudienceAccount[]; activeId: string; onPick: (id: string) => void }) {
  return (
    <div role="tablist" className="flex w-full gap-2 overflow-x-auto [scrollbar-width:none]">
      {accounts.map((account) => (
        <button
          key={account.id}
          type="button"
          role="tab"
          aria-selected={account.id === activeId}
          onClick={() => onPick(account.id)}
          className={`flex max-w-[240px] shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left ${
            account.id === activeId ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#e9e9ea] bg-white hover:border-[#c7c9ce]'
          }`}
        >
          <PlatformMark platform={account.platform} size={28} />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-medium text-[#20242d]">{account.account_name}</span>
            <span className="truncate text-xs text-[#8f99a7]">{account.platform?.value_param}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

function AudienceContent({ branchId }: { branchId: string }) {
  const navigate = useNavigate()
  const { data: accounts = [], isLoading, isError, error } = useAudienceAccounts(branchId)
  const refresh = useRefreshAudience()
  const [accountId, setAccountId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; description: string } | null>(null)
  const closeToast = useCallback(() => setToast(null), [])
  const account = accounts.find((item) => item.id === accountId) ?? accounts[0]

  const pickAccount = (id: string) => {
    refresh.reset()
    setAccountId(id)
  }
  const failure = isError ? error : refresh.error

  return (
    <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
      {toast && <SuccessToast message={toast.message} description={toast.description} onClose={closeToast} />}

      <PageHeader title="Audiens" description="Umur, gender, dan daerah orang yang mengikuti dan melihat kontenmu.">
        {account?.can_refresh && (
          <button
            type="button"
            disabled={refresh.isPending}
            onClick={() =>
              refresh.mutate(account.id, {
                onSuccess: () => setToast({ message: 'Data audiens diperbarui', description: account.account_name }),
              })
            }
            aria-label="Perbarui"
            title="Ambil data terbaru sekarang"
            className="flex h-10 items-center gap-2 rounded-lg border border-[#4e5bd6] px-3 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc] disabled:opacity-60"
          >
            <RefreshCw size={18} className={refresh.isPending ? 'animate-spin' : ''} />
            <span className="hidden whitespace-nowrap md:inline">{refresh.isPending ? 'Memperbarui...' : 'Perbarui'}</span>
          </button>
        )}
      </PageHeader>

      {failure && (
        <div className="flex w-full items-start gap-3 rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3">
          <DynamicLucideIcon name="circle-alert" size={16} className="mt-0.5 shrink-0 text-[#c83e50]" />
          <p className="min-w-0 flex-1 text-xs leading-[1.6] text-[#c83e50]">{getApiErrorMessage(failure)}</p>
        </div>
      )}

      {isLoading && <p className="w-full py-10 text-center text-sm text-[#8f99a7]">Memuat audiens...</p>}

      {!isLoading && !isError && !account && (
        <div className="flex w-full flex-col items-center gap-3">
          <MarketingEmptyCard
            icon="users-round"
            title="Belum ada akun sosial media"
            description="Hubungkan Instagram atau Facebook dulu, lalu Luma mengumpulkan data audiensnya."
          />
          <button type="button" onClick={() => navigate('/pemasaran/akun-sosial-media')} className="text-sm font-semibold text-[#4e5bd6] hover:underline">
            Buka Akun Sosial Media
          </button>
        </div>
      )}

      {account && (
        <>
          <AccountTabs accounts={accounts} activeId={account.id} onPick={pickAccount} />
          {account.updated_at && (
            <div className="flex w-full flex-col gap-2">
              <AudienceSummary account={account} />
              <p className="text-xs text-[#8f99a7]">Data per {formatUpdatedAt(account.updated_at)}</p>
            </div>
          )}
          <AudienceNotice account={account} />
          <DemographicCards key={`demografi-${account.id}`} account={account} />
          <AudiencePosts key={account.id} branchId={branchId} accountId={account.id} />
        </>
      )}
    </div>
  )
}
