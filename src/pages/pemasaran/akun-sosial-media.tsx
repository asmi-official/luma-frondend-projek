import { useCallback, useState, type ReactNode } from 'react'
import { isAxiosError } from 'axios'
import { Pencil, Power, PowerOff, RefreshCw, ShieldCheck, Unlink } from 'lucide-react'
import {
  useCheckSocialAccount,
  useDeleteSocialAccount,
  socialAccountsOptions,
  useSocialPlatforms,
  useUpdateSocialAccount,
  type SocialAccountListQuery,
} from '../../api/socialAccount'
import AccentSummaryCard from '../../components/global/AccentSummaryCard'
import type { ActionMenuItem } from '../../components/global/ActionMenu'
import CustomConfirmModal from '../../components/global/CustomConfirmModal'
import BranchPage from '../../components/global/BranchPage'
import FilterDropdown, { type FilterDropdownOption } from '../../components/global/FilterDropdown'
import ListToolbar, { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import ResponsiveList from '../../components/global/ResponsiveList'
import { SuccessToast } from '../../components/global/SuccessToast'
import ConnectSocialModal from '../../components/pemasaran/ConnectSocialModal'
import PlatformMark from '../../components/pemasaran/PlatformMark'
import SocialAccountCard from '../../components/pemasaran/SocialAccountCard'
import SocialAccountFormDrawer, { type SocialAccountFormTarget } from '../../components/pemasaran/SocialAccountFormDrawer'
import SocialAccountTableRow from '../../components/pemasaran/SocialAccountTableRow'
import { useSocialOAuthPopup, type SocialOAuthResult } from '../../components/pemasaran/useSocialOAuthPopup'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import { useAuthStore } from '../../store/authStore'
import { SOCIAL_ACCOUNT_STATUSES, type SocialAccount, type SocialAccountStatus } from './types'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'


const STATUS_OPTIONS: FilterDropdownOption<SocialAccountStatus>[] = (
  Object.keys(SOCIAL_ACCOUNT_STATUSES) as SocialAccountStatus[]
).map((value) => ({ value, label: SOCIAL_ACCOUNT_STATUSES[value].label }))

/** First field message, else the general message, from a failed API call */
function getApiErrorMessage(error: unknown) {
  if (!isAxiosError(error)) return 'Terjadi kesalahan. Silakan coba lagi.'
  if (error.code === 'ECONNABORTED') return 'Platform terlalu lama merespons. Silakan coba lagi.'
  const data = error.response?.data as { message?: string; errors?: { message: string }[] } | undefined
  return data?.errors?.[0]?.message ?? data?.message ?? 'Terjadi kesalahan. Silakan coba lagi.'
}

export default function SocialAccounts() {
  return <BranchPage pageTitle="Akun Sosial Media">{(branch) => <SocialAccountsContent branchId={branch.id} />}</BranchPage>
}

function SocialAccountsContent({ branchId }: { branchId: string }) {
  const pageSize = usePageSize()
  const [search, setSearch] = useState('')
  /** flex_params id of the platform */
  const [platformId, setPlatformId] = useState<string | null>(null)
  const [status, setStatus] = useState<SocialAccountStatus | null>(null)
  const [page, setPage] = useState(1)
  const [isConnectOpen, setIsConnectOpen] = useState(false)
  const [formTarget, setFormTarget] = useState<SocialAccountFormTarget | null>(null)
  const [disconnectTarget, setDisconnectTarget] = useState<SocialAccount | null>(null)
  const [toast, setToast] = useState<{ message: string; description: string } | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])
  const debouncedSearch = useDebouncedValue(search.trim())

  const user = useAuthStore((state) => state.user)
  // The API only lets the Owner change accounts; employees can still see the list
  const isOwner = user?.role === 'Owner'

  // active platforms, with whether "Hubungkan" can open the platform's own sign-in page
  const { data: platformData } = useSocialPlatforms()
  const platforms = platformData?.data ?? []
  const platformById = new Map(platforms.map((platform) => [platform.id, platform]))
  const platformOptions: FilterDropdownOption<string>[] = platforms.map((platform) => ({
    value: platform.id,
    label: platform.value_param,
  }))

  const listQuery: SocialAccountListQuery = {
    company_id: branchId,
    search: debouncedSearch || undefined,
    filter: [
      ...(platformId ? [{ key: 'platform_id' as const, operator: 'equal' as const, value: platformId }] : []),
      ...(status ? [{ key: 'status' as const, operator: 'equal' as const, value: status }] : []),
    ],
    sort: 'created_at',
    order: 'desc',
    limit: pageSize,
  }
  const { data, isLoading, isError, more } = usePagedQuery((page) => socialAccountsOptions({ ...listQuery, page }), page)
  const accounts = data?.data ?? []
  // The summary counts every account of the branch, whatever the filters
  const countByPlatform = data?.count_by_platform ?? {}
  const needsAttention = data?.count_needs_attention ?? 0
  const hasAnyAccount = Object.values(countByPlatform).some((count) => count > 0)

  const currentPage = data?.meta.page ?? page
  const totalPages = Math.max(1, data?.meta.total_pages ?? 1)
  const totalItems = data?.meta.total ?? 0
  const rangeStart = accounts.length === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const rangeEnd = rangeStart === 0 ? 0 : rangeStart + accounts.length - 1

  const updateMutation = useUpdateSocialAccount()
  const checkMutation = useCheckSocialAccount()
  const deleteMutation = useDeleteSocialAccount()

  const runRowAction = (action: () => void) => {
    setActionError(null)
    action()
  }

  const handleCheck = (account: SocialAccount) =>
    runRowAction(() =>
      checkMutation.mutate(account.id, {
        onSuccess: ({ data: checked }) => {
          if (checked.status === 'connected') {
            setToast({ message: 'Koneksi akun aktif', description: `${checked.account_name} siap memposting otomatis` })
          } else {
            setActionError(`${checked.account_name} perlu dihubungkan ulang: ${checked.last_error ?? 'izin akun tidak lagi berlaku'}`)
          }
        },
        onError: (error) => setActionError(getApiErrorMessage(error)),
      }),
    )

  // Switching an API account back on tests its token again, so this can fail like connecting does
  const handleToggleActive = (account: SocialAccount) =>
    runRowAction(() =>
      updateMutation.mutate(
        { id: account.id, is_active: !account.is_active },
        {
          onSuccess: ({ data: updated }) =>
            setToast({
              message: updated.is_active ? 'Akun diaktifkan' : 'Akun dinonaktifkan',
              description: updated.is_active
                ? `${updated.account_name} kembali dipakai saat konten ditayangkan`
                : `${updated.account_name} dilewati saat konten ditayangkan`,
            }),
          onError: (error) => setActionError(getApiErrorMessage(error)),
        },
      ),
    )

  const handleDisconnect = () => {
    if (!disconnectTarget) return
    const target = disconnectTarget
    deleteMutation.mutate(target.id, {
      onSuccess: () => {
        setDisconnectTarget(null)
        setToast({ message: 'Akun diputuskan', description: `${target.account_name} tidak lagi terhubung ke Luma` })
      },
      onError: (error) => {
        setDisconnectTarget(null)
        setActionError(getApiErrorMessage(error))
      },
    })
  }

  const handleSaved = (_account: SocialAccount, message: { title: string; description: string }) => {
    if (formTarget?.mode === 'create') setPage(1)
    setFormTarget(null)
    setToast({ message: message.title, description: message.description })
  }

  // the platform's own sign-in page in a popup; the result comes back once the account is saved
  const handleOAuthResult = useCallback((result: SocialOAuthResult) => {
    if (result.ok) {
      setPage(1)
      setToast({
        message: result.title,
        // the platform reused the account signed in on this browser: say how to add a different one
        description: result.reconnected ? result.message : `${result.account_name ?? 'Akun'} siap dipakai menayangkan konten`,
      })
    } else {
      setActionError(`${result.title}: ${result.message}`)
    }
  }, [])
  const oauth = useSocialOAuthPopup(branchId, handleOAuthResult)

  const resetPage =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value)
      setPage(1)
    }

  const getMenuItems = (account: SocialAccount): ActionMenuItem[] => {
    // Only the Owner can change accounts; everyone else sees the list without actions
    if (!isOwner) return []

    const isApi = account.publish_mode === 'api'
    const needsReconnect = isApi && account.status !== 'connected'
    const openForm = () => runRowAction(() => setFormTarget({ mode: 'edit', account }))
    // A platform with its own sign-in page reconnects there instead of in the token form
    const canSignIn = platformById.get(account.platform_id)?.can_connect
    const reconnect = canSignIn
      ? () =>
          runRowAction(() =>
            oauth.connect(account.platform_id).catch((error) => setActionError(getApiErrorMessage(error))),
          )
      : openForm

    return [
      ...(needsReconnect ? [] : [{ label: 'Edit', icon: <Pencil size={16} />, onClick: openForm }]),
      // Also for a working account: a permission added later is only granted by signing in again
      ...(needsReconnect || (isApi && canSignIn)
        ? [{ label: 'Hubungkan Ulang', icon: <RefreshCw size={16} />, onClick: reconnect }]
        : []),
      ...(isApi ? [{ label: 'Cek Koneksi', icon: <ShieldCheck size={16} />, onClick: () => handleCheck(account) }] : []),
      account.is_active
        ? { label: 'Nonaktifkan', icon: <PowerOff size={16} />, onClick: () => handleToggleActive(account) }
        : { label: 'Aktifkan', icon: <Power size={16} />, onClick: () => handleToggleActive(account) },
      {
        label: 'Putuskan',
        icon: <Unlink size={16} />,
        destructive: true,
        onClick: () => runRowAction(() => setDisconnectTarget(account)),
      },
    ]
  }

  let listMessage: ReactNode = null
  if (isLoading) {
    listMessage = <p className="py-10 text-center text-sm text-[#8f99a7]">Memuat akun sosial media...</p>
  } else if (isError) {
    listMessage = (
      <p className="px-4 py-10 text-center text-sm text-[#c83e50]">
        Gagal memuat akun sosial media. Silakan muat ulang halaman.
      </p>
    )
  } else if (accounts.length === 0) {
    listMessage = (
      <div className="flex w-full flex-col items-center gap-1 px-4 py-10 text-center">
        <p className="text-sm text-[#8f99a7]">
          {hasAnyAccount ? 'Tidak ada akun ditemukan' : 'Belum ada akun sosial media terhubung'}
        </p>
        {!hasAnyAccount && (
          <p className="text-xs text-[#8f99a7]">
            Tanpa akun terhubung, konten tetap disiapkan lengkap untuk kamu unggah sendiri.
          </p>
        )}
      </div>
    )
  }

  return (
    <>
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        {toast && <SuccessToast message={toast.message} description={toast.description} onClose={closeToast} />}

        <PageHeader
          title="Akun Sosial Media"
          description="Hubungkan akun Instagram, Facebook, dan TikTok bisnismu supaya konten yang kamu setujui tayang sesuai jadwal."
          actionLabel={isOwner ? 'Hubungkan Akun' : undefined}
          onAction={isOwner ? () => setIsConnectOpen(true) : undefined}
        />

        <div className="grid w-full grid-cols-2 gap-4 lg:flex">
          {platforms.map((platform) => (
            <AccentSummaryCard
              key={platform.id}
              label={platform.value_param}
              value={(countByPlatform[platform.id] ?? 0).toLocaleString('id-ID')}
              unit="Akun"
              description="Akun yang terhubung"
              accentColor={platform.color_icon ?? '#ced2ff'}
              iconBg={platform.color_bg_icon ?? '#edeffb'}
              icon={<PlatformMark platform={platform} size={24} />}
            />
          ))}
          <AccentSummaryCard
            label="Perlu Perhatian"
            value={needsAttention.toLocaleString('id-ID')}
            unit="Akun"
            description="Perlu dihubungkan ulang"
            accentColor="#ffeccf"
            iconBg="#fff5e5"
            icon={<DynamicLucideIcon name="triangle-alert" size={16} className="text-[#cb7b00]" />}
          />
        </div>

        <div className="flex w-full items-start gap-3 rounded-xl border border-[#d3dcf3] bg-[#f7f8fc] p-4">
          <DynamicLucideIcon name="shield-check" size={18} className="mt-0.5 shrink-0 text-[#4e5bd6]" />
          <p className="text-xs leading-[1.6] text-[#6a7789]">
            Luma hanya menyimpan access token, dan selalu dalam bentuk terenkripsi.{' '}
            <span className="font-medium text-[#20242d]">Password akunmu tidak pernah diminta maupun disimpan</span>, dan
            izinnya bisa kamu cabut kapan saja dari pengaturan akun tersebut.
          </p>
        </div>

        {actionError && (
          <div className="flex w-full items-start gap-3 rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3">
            <DynamicLucideIcon name="circle-alert" size={16} className="mt-0.5 shrink-0 text-[#c83e50]" />
            <p className="min-w-0 flex-1 text-xs leading-[1.6] text-[#c83e50]">{actionError}</p>
            <button
              type="button"
              onClick={() => setActionError(null)}
              aria-label="Tutup pesan"
              className="shrink-0 text-[#c83e50] hover:text-[#a72131]"
            >
              <DynamicLucideIcon name="x" size={16} />
            </button>
          </div>
        )}

        <ListToolbar
          search={
            <ToolbarSearch
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari nama akun atau username..."
            />
          }
        >
          <FilterDropdown allLabel="Semua Platform" icon="share-2" options={platformOptions} value={platformId} onChange={resetPage(setPlatformId)} />
          <FilterDropdown allLabel="Semua Status" icon="circle-dot" options={STATUS_OPTIONS} value={status} onChange={resetPage(setStatus)} />
        </ListToolbar>

        <ResponsiveList
          message={listMessage}
          cards={accounts.map((account) => (
            <SocialAccountCard key={account.id} account={account} menuItems={getMenuItems(account)} />
          ))}
        >
          <div className="flex min-w-[960px] flex-col items-start">
            <div className="flex h-[41px] w-full items-center gap-4 border-b border-[#ebedf1] bg-[#fafafb] px-4 text-xs leading-[1.4] font-medium whitespace-nowrap text-[#797c81]">
              <p className="min-w-[220px] flex-1">Akun</p>
              <p className="w-[120px] shrink-0">Platform</p>
              <p className="w-[120px] shrink-0">Cara Tayang</p>
              <p className="w-[160px] shrink-0">Izin Berlaku s/d</p>
              <p className="w-[140px] shrink-0">Dihubungkan oleh</p>
              <p className="w-[130px] shrink-0">Status</p>
              <p className="w-10 shrink-0 text-center">Aksi</p>
            </div>

            {accounts.map((account, index) => (
              <SocialAccountTableRow
                key={account.id}
                account={account}
                isAlternate={index % 2 === 1}
                menuItems={getMenuItems(account)}
              />
            ))}
          </div>
        </ResponsiveList>

        <Pagination
          page={currentPage}
          totalPages={totalPages}
          onChange={setPage}
          rangeStart={rangeStart}
          rangeEnd={rangeEnd}
          totalItems={totalItems}
          itemLabel="akun"
          more={more}
        />
      </div>

      <ConnectSocialModal
        open={isConnectOpen}
        platforms={platforms}
        onClose={() => setIsConnectOpen(false)}
        onSelect={(platform) => {
          setIsConnectOpen(false)
          setActionError(null)
          if (platform.can_connect) {
            oauth.connect(platform.id).catch((error) => setActionError(getApiErrorMessage(error)))
          } else {
            setFormTarget({ mode: 'create', platform })
          }
        }}
      />

      <SocialAccountFormDrawer branchId={branchId} target={formTarget} onClose={() => setFormTarget(null)} onSaved={handleSaved} />

      <CustomConfirmModal
        open={disconnectTarget !== null}
        title="Putuskan akun ini?"
        description={
          <>
            <span className="font-medium text-[#20242d]">{disconnectTarget?.account_name}</span> tidak akan dipakai lagi untuk
            menayangkan konten. Kamu bisa menghubungkannya lagi kapan saja.
          </>
        }
        icon={<Unlink size={22} />}
        confirmText="Ya, Putuskan"
        isLoading={deleteMutation.isPending}
        onConfirm={handleDisconnect}
        onCancel={() => setDisconnectTarget(null)}
      />
    </>
  )
}
