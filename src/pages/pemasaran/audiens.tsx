import { RefreshCw } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAudienceAccounts, useRefreshAudience } from '../../api/marketingAudience'
import BranchPage from '../../components/global/BranchPage'
import PageHeader from '../../components/global/PageHeader'
import { SuccessToast } from '../../components/global/SuccessToast'
import AudienceNotice from '../../components/pemasaran/audiens/AudienceNotice'
import AudiencePosts from '../../components/pemasaran/audiens/AudiencePosts'
import AudienceSummary from '../../components/pemasaran/audiens/AudienceSummary'
import { followersNote, isFacebook } from '../../components/pemasaran/audiens/audienceText'
import { combineAccounts } from '../../components/pemasaran/audiens/combineAccounts'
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

type Section = 'dashboard' | 'log'

const SECTIONS: { key: Section; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'log', label: 'Log Konten' },
]

function SectionTabs({ active, onPick }: { active: Section; onPick: (section: Section) => void }) {
  return (
    <div role="tablist" className="flex w-full border-b border-[#ebedf1]">
      {SECTIONS.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={active === key}
          onClick={() => onPick(key)}
          className={`-mb-px h-11 flex-1 border-b-2 px-5 text-sm sm:flex-none ${
            active === key ? 'border-[#4e5bd6] font-semibold text-[#4e5bd6]' : 'border-transparent text-[#6a7789] hover:text-[#20242d]'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

/** The numbers of the picked accounts (added up when there are more), and who their audience is */
function AudienceDashboard({ accounts }: { accounts: AudienceAccount[] }) {
  const isCombined = accounts.length > 1
  const totals = combineAccounts(accounts)
  const notices = accounts.filter((account) => account.status !== 'ready')
  const note = accounts.some(isFacebook) ? 'Facebook tidak lagi memberi umur dan gender pengikut Halaman, hanya daerahnya.' : undefined
  return (
    <>
      {totals.updated_at && (
        <div className="flex w-full flex-col gap-2">
          <AudienceSummary totals={totals} note={isCombined ? `Gabungan ${accounts.length} akun` : followersNote(accounts[0])} />
          <p className="text-xs text-[#8f99a7]">
            Data per {formatUpdatedAt(totals.updated_at)}
            {isCombined && '. Orang yang sama di dua akun terhitung dua kali.'}
          </p>
        </div>
      )}
      {notices.length > 0 && (
        <div className={`grid w-full grid-cols-1 gap-3 ${notices.length > 1 ? 'lg:grid-cols-2' : ''}`}>
          {notices.map((account) => (
            <AudienceNotice key={account.id} account={account} showName={isCombined} />
          ))}
        </div>
      )}
      <DemographicCards demographics={totals.demographics} note={note} />
    </>
  )
}

function AccountTab({ isActive, onClick, icon, title, subtitle }: { isActive: boolean; onClick: () => void; icon: ReactNode; title: string; subtitle?: string }) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className={`flex max-w-[240px] shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left ${
        isActive ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#e9e9ea] bg-white hover:border-[#c7c9ce]'
      }`}
    >
      {icon}
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium text-[#20242d]">{title}</span>
        <span className="truncate text-xs text-[#8f99a7]">{subtitle}</span>
      </span>
    </button>
  )
}

/** Filter for both tabs; null = every account */
function AccountFilter({ accounts, value, onChange }: { accounts: AudienceAccount[]; value: string | null; onChange: (id: string | null) => void }) {
  return (
    <div role="group" aria-label="Akun" className="flex w-full gap-2 overflow-x-auto [scrollbar-width:none]">
      <AccountTab
        isActive={value === null}
        onClick={() => onChange(null)}
        icon={
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#edeffb]">
            <DynamicLucideIcon name="layers" size={15} className="text-[#4e5bd6]" />
          </span>
        }
        title="Semua Akun"
        subtitle={`${accounts.length} akun`}
      />
      {accounts.map((account) => (
        <AccountTab
          key={account.id}
          isActive={value === account.id}
          onClick={() => onChange(account.id)}
          icon={<PlatformMark platform={account.platform} size={28} />}
          title={account.account_name}
          subtitle={account.platform?.value_param}
        />
      ))}
    </div>
  )
}

function AudienceContent({ branchId }: { branchId: string }) {
  const navigate = useNavigate()
  const { data: accounts = [], isLoading, isError, error } = useAudienceAccounts(branchId)
  const refresh = useRefreshAudience()
  const [section, setSection] = useState<Section>('dashboard')
  const [accountId, setAccountId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; description: string } | null>(null)
  const closeToast = useCallback(() => setToast(null), [])
  // a business with one account has nothing to choose between
  const picked = accounts.find((account) => account.id === accountId) ?? null
  const shown = picked ? [picked] : accounts
  const refreshable = shown.filter((account) => account.can_refresh)

  const pickAccount = (id: string | null) => {
    refresh.reset()
    setAccountId(id)
  }
  const failure = isError ? error : refresh.error

  return (
    <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
      {toast && <SuccessToast message={toast.message} description={toast.description} onClose={closeToast} />}

      <PageHeader title="Audiens" description="Umur, gender, dan daerah orang yang mengikuti dan melihat kontenmu.">
        {refreshable.length > 0 && (
          <button
            type="button"
            disabled={refresh.isPending}
            onClick={() =>
              refresh.mutate(
                refreshable.map((account) => account.id),
                { onSuccess: () => setToast({ message: 'Data audiens diperbarui', description: picked?.account_name ?? 'Semua akun' }) },
              )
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

      {!isLoading && !isError && accounts.length === 0 && (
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

      {accounts.length > 0 && (
        <>
          <SectionTabs active={section} onPick={setSection} />
          {accounts.length > 1 && <AccountFilter accounts={accounts} value={picked?.id ?? null} onChange={pickAccount} />}
          {section === 'dashboard' ? (
            <AudienceDashboard accounts={shown} />
          ) : (
            <AudiencePosts key={picked?.id ?? 'all'} branchId={branchId} accountId={picked?.id ?? null} showAccount={shown.length > 1} />
          )}
        </>
      )}
    </div>
  )
}
