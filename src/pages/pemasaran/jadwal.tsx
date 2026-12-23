import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { Ban, CalendarClock, Check, Copy, Download, ExternalLink, Pencil, Power, PowerOff, RotateCw, Search, Trash2 } from 'lucide-react'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  useDeleteMarketingSchedule,
  useMarketingPublications,
  useMarketingSchedules,
  usePublicationAction,
  useSetMarketingScheduleActive,
} from '../../api/marketingSchedules'
import ActionMenu, { type ActionMenuItem } from '../../components/global/ActionMenu'
import CustomConfirmModal from '../../components/global/CustomConfirmModal'
import BranchPage from '../../components/global/BranchPage'
import PageHeader from '../../components/global/PageHeader'
import { SuccessToast } from '../../components/global/SuccessToast'
import FormDialog from '../../components/pemasaran/FormDialog'
import { dialogInputSx } from '../../components/pemasaran/formStyles'
import MarketingEmptyCard from '../../components/pemasaran/MarketingEmptyCard'
import ScheduleFormDrawer, { type ScheduleFormTarget } from '../../components/pemasaran/ScheduleFormDrawer'
import { getApiErrorMessage } from '../../lib/apiError'
import { useContentCategories } from '../../api/marketingContents'
import {
  MARKETING_CONTENT_STATUSES,
  PUBLICATION_STATUSES,
  WEEK_DAYS,
  type MarketingPublication,
  type MarketingSchedule,
  postsAutomatically,
} from './types'

const DAY_MS = 24 * 60 * 60 * 1000
const UPCOMING_DAYS = 7

/** Upcoming posts and the schedules are separate tabs, so a long list of one never pushes the other out of sight */
type PageTab = 'publications' | 'history' | 'schedules'

// riwayat tayang: postingan yang sudah lewat jam tayangnya, maksimal rentang yang diizinkan API (±2 bulan)
const HISTORY_DAYS = 60

/** Status filter of the Tayang tab; "failed" also covers content the AI could not make or that was rejected */
type PublicationFilter = 'all' | 'scheduled' | 'published' | 'failed' | 'skipped' | 'manual'

const PUBLICATION_FILTERS: { key: PublicationFilter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'scheduled', label: 'Terjadwal' },
  { key: 'published', label: 'Tayang' },
  { key: 'failed', label: 'Gagal / Error' },
  { key: 'skipped', label: 'Dilewati' },
  { key: 'manual', label: 'Unggah Manual' },
]

const publicationBucket = (publication: MarketingPublication): Exclude<PublicationFilter, 'all'> => {
  const contentStatus = publication.content?.status
  if (publication.status === 'failed' || (publication.status === 'pending' && (contentStatus === 'failed' || contentStatus === 'rejected'))) {
    return 'failed'
  }
  if (publication.status === 'pending' || publication.status === 'publishing') return 'scheduled'
  return publication.status === 'cancelled' ? 'skipped' : publication.status
}

/** finished publications can be removed from the list; waiting ones are cancelled instead */
const DELETABLE_STATUSES: MarketingPublication['status'][] = ['published', 'failed', 'skipped', 'cancelled', 'manual']
const isDeletable = (publication: MarketingPublication) => DELETABLE_STATUSES.includes(publication.status)

type ScheduleFilter = 'all' | 'active' | 'stopped'

const SCHEDULE_FILTERS: { key: ScheduleFilter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'active', label: 'Aktif' },
  { key: 'stopped', label: 'Berhenti' },
]

const ALL_CATEGORIES = 'all'

function FilterChips<T extends string>({
  options,
  value,
  counts,
  onChange,
}: {
  options: { key: T; label: string }[]
  value: T
  counts: Record<T, number>
  onChange: (key: T) => void
}) {
  return (
    <div className="flex w-full gap-2 overflow-x-auto [scrollbar-width:none]">
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          aria-pressed={value === option.key}
          onClick={() => onChange(option.key)}
          className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${
            value === option.key
              ? 'border-[#4e5bd6] bg-[#f6f7fe] font-medium text-[#4e5bd6]'
              : 'border-[#e9e9ea] bg-white text-[#6a7789] hover:border-[#c7c9ce]'
          }`}
        >
          {option.label}
          <span className={option.key === 'failed' && counts[option.key] > 0 ? 'font-semibold text-[#c83e50]' : ''}>{counts[option.key]}</span>
        </button>
      ))}
    </div>
  )
}

function NoMatch({ label, onReset }: { label: string; onReset?: () => void }) {
  return (
    <div className="flex w-full flex-col items-center gap-2 py-6 text-center">
      <p className="text-sm text-[#8f99a7]">{label}</p>
      {onReset && (
        <button type="button" onClick={onReset} className="text-sm font-medium text-[#4e5bd6] hover:underline">
          Hapus filter
        </button>
      )}
    </div>
  )
}

/** Search box + category picker shared by both tabs */
function FilterBar({
  search,
  onSearch,
  searchPlaceholder,
  category,
  onCategory,
  categories,
}: {
  search: string
  onSearch: (value: string) => void
  searchPlaceholder: string
  category: string
  onCategory: (value: string) => void
  categories: { id: string; value_param: string }[]
}) {
  return (
    <div className="flex w-full flex-col gap-2 sm:flex-row">
      <TextField
        value={search}
        onChange={(event) => onSearch(event.target.value)}
        placeholder={searchPlaceholder}
        size="small"
        sx={{ ...dialogInputSx, flex: 1 }}
        slotProps={{ input: { startAdornment: <Search size={16} className="mr-2 shrink-0 text-[#8f99a7]" /> } }}
      />
      <TextField select value={category} onChange={(event) => onCategory(event.target.value)} size="small" sx={{ ...dialogInputSx, minWidth: 200 }}>
        <MenuItem value={ALL_CATEGORIES}>Semua kategori</MenuItem>
        {categories.map((item) => (
          <MenuItem key={item.id} value={item.id}>
            {item.value_param}
          </MenuItem>
        ))}
      </TextField>
    </div>
  )
}

const WIB = 'Asia/Jakarta'
const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: WIB,
  })
const formatDayLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: WIB,
  })
const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: WIB,
  })
const dayKey = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: WIB })

/** "Sen, Rab, Jum · 10:00, 19:00" */
function repeatSummary(schedule: MarketingSchedule) {
  const times = schedule.publish_times.join(', ')
  if (schedule.repeat_type === 'once') {
    return `${new Date(`${schedule.start_date}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} · ${times}`
  }
  if (schedule.repeat_type === 'daily') return `Setiap hari · ${times}`
  const days = WEEK_DAYS.filter((day) => schedule.days_of_week.includes(day.value)).map((day) => day.short)
  return `${days.join(', ')} · ${times}`
}

type Badge = { label: string; bg: string; border: string; text: string }

/** a manual account's publication waits for its content to be approved; an automatic one does not */
const isAutomatic = (publication: MarketingPublication) => publication.account !== null && postsAutomatically(publication.account)

/** A pending publication shows how far its content is: being made, waiting for approval (manual accounts), or ready */
function publicationBadge(publication: MarketingPublication): Badge {
  if (publication.status !== 'pending' || !publication.content) return PUBLICATION_STATUSES[publication.status]
  const content = MARKETING_CONTENT_STATUSES[publication.content.status]
  switch (publication.content.status) {
    case 'approved':
      return PUBLICATION_STATUSES.pending
    case 'draft':
      return isAutomatic(publication) ? PUBLICATION_STATUSES.pending : { ...content, label: 'Menunggu Persetujuan' }
    case 'failed':
      return { ...content, label: 'Konten Gagal Dibuat' }
    case 'rejected':
      return { ...content, label: 'Konten Ditolak' }
    default:
      return { ...content, label: 'Konten Sedang Dibuat' }
  }
}

function StatusBadge({ badge }: { badge: Badge }) {
  return (
    <span
      className="shrink-0 rounded-xl border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap"
      style={{
        backgroundColor: badge.bg,
        borderColor: badge.border,
        color: badge.text,
      }}
    >
      {badge.label}
    </span>
  )
}

function AccountAvatar({ account, size = 'size-8' }: { account: { account_name: string; avatar_url: string | null } | null; size?: string }) {
  if (account?.avatar_url) return <img src={account.avatar_url} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
  return (
    <span className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-[#edeffb] text-[10px] font-semibold text-[#4e5bd6]`}>
      {(account?.account_name ?? '?').charAt(0).toUpperCase()}
    </span>
  )
}

const smallButtonClass =
  'flex h-8 items-center gap-1.5 rounded-lg border border-[#e9e9ea] px-2.5 text-xs font-medium text-[#20242d] hover:border-[#c7c9ce] disabled:opacity-50'

function SmallButton({ onClick, icon, children, disabled }: { onClick: () => void; icon: ReactNode; children: ReactNode; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={smallButtonClass}>
      {icon}
      {children}
    </button>
  )
}

type PublicationRowProps = {
  publication: MarketingPublication
  busy: boolean
  onRetry: () => void
  onCancel: () => void
  onMarkPublished: () => void
  onCopyCaption: () => void
  onReview: () => void
  onDelete: () => void
}

/** One account at one publish time: what goes out, its status, and what the owner can do about it */
function PublicationRow({ publication, busy, onRetry, onCancel, onMarkPublished, onCopyCaption, onReview, onDelete }: PublicationRowProps) {
  const { content, account, status } = publication
  const contentStatus = content?.status ?? ''
  const needsReview =
    status === 'pending' && (['failed', 'rejected'].includes(contentStatus) || (contentStatus === 'draft' && !isAutomatic(publication)))
  const uploadByHand = (status === 'manual' || status === 'failed') && Boolean(content?.result_url)

  return (
    <div className="flex w-full flex-col gap-3 rounded-2xl border border-[#ebedf1] bg-white p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="w-12 shrink-0 text-sm font-semibold text-[#20242d]">{formatTime(publication.scheduled_at)}</span>
        {(content?.media_type === 'video' ? content.thumbnail_url : content?.result_url) ? (
          <img
            src={(content?.media_type === 'video' ? content.thumbnail_url : content?.result_url) ?? ''}
            alt=""
            className="size-12 shrink-0 rounded-lg border border-[#ebedf1] object-cover"
          />
        ) : (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#f5f6f7] text-[#a9b0bb]">
            <CalendarClock size={18} />
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <AccountAvatar account={account} size="size-5" />
            <span className="truncate text-sm font-medium text-[#20242d]">{account?.account_name ?? 'Akun dihapus'}</span>
            <span className="shrink-0 text-xs text-[#8f99a7]">· {account?.platform?.value_param ?? '-'}</span>
          </div>
          <p className="truncate text-xs text-[#6a7789]">
            {publication.schedule?.name ?? (publication.schedule_id ? 'Jadwal dihapus' : 'Buat Konten')}
            {content?.prompt ? ` — ${content.prompt}` : ''}
          </p>
          {publication.error && <p className="text-xs text-[#c83e50]">{publication.error}</p>}
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
        <StatusBadge badge={publicationBadge(publication)} />
        {needsReview && (
          <SmallButton onClick={onReview} icon={<Check size={14} />}>
            Tinjau
          </SmallButton>
        )}
        {status === 'published' && publication.permalink && (
          <a href={publication.permalink} target="_blank" rel="noreferrer" className={`${smallButtonClass} text-[#4e5bd6]`}>
            <ExternalLink size={14} /> Lihat Post
          </a>
        )}
        {uploadByHand && (
          <>
            <a href={content!.result_url!} download target="_blank" rel="noreferrer" className={smallButtonClass}>
              <Download size={14} /> Unduh
            </a>
            <SmallButton onClick={onCopyCaption} icon={<Copy size={14} />}>
              Salin Caption
            </SmallButton>
          </>
        )}
        {(status === 'failed' || status === 'skipped') && (
          <SmallButton onClick={onRetry} disabled={busy} icon={<RotateCw size={14} />}>
            Coba Ulang
          </SmallButton>
        )}
        {(status === 'manual' || status === 'failed' || status === 'skipped') && (
          <SmallButton onClick={onMarkPublished} disabled={busy} icon={<Check size={14} />}>
            Sudah Tayang
          </SmallButton>
        )}
        {status === 'pending' && (
          <SmallButton onClick={onCancel} disabled={busy} icon={<Ban size={14} />}>
            Batalkan
          </SmallButton>
        )}
        {isDeletable(publication) && (
          <button
            type="button"
            onClick={onDelete}
            disabled={busy}
            aria-label={`Hapus tayang ${account?.account_name ?? ''}`}
            title="Hapus dari daftar"
            className="flex size-8 items-center justify-center rounded-lg border border-[#e9e9ea] text-[#c83e50] hover:border-[#f2c7ce] hover:bg-[#fdedef] disabled:opacity-50"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  )
}

type ScheduleCardProps = {
  schedule: MarketingSchedule
  isMenuOpen: boolean
  onToggleMenu: () => void
  onEdit: () => void
  onToggleActive: () => void
  onDelete: () => void
}

function ScheduleCard({ schedule, isMenuOpen, onToggleMenu, onEdit, onToggleActive, onDelete }: ScheduleCardProps) {
  const accounts = schedule.accounts.map((row) => row.account).filter((account) => account !== null)
  const manualCount = accounts.filter((account) => !postsAutomatically(account)).length
  const menuItems: ActionMenuItem[] = [
    { label: 'Edit', icon: <Pencil size={16} />, onClick: onEdit },
    schedule.is_active
      ? {
          label: 'Hentikan',
          icon: <PowerOff size={16} />,
          onClick: onToggleActive,
        }
      : {
          label: 'Aktifkan',
          icon: <Power size={16} />,
          onClick: onToggleActive,
        },
    {
      label: 'Hapus',
      icon: <Trash2 size={16} />,
      onClick: onDelete,
      destructive: true,
    },
  ]

  return (
    <div className={`flex w-full flex-col gap-3 rounded-2xl border border-[#ebedf1] bg-white p-5 ${schedule.is_active ? '' : 'opacity-70'}`}>
      <div className="flex w-full items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#edeffb] text-[#4e5bd6]">
          <CalendarClock size={20} />
        </span>
        <button type="button" onClick={onEdit} className="flex min-w-0 flex-1 flex-col items-start text-left">
          <p className="w-full truncate text-base leading-[1.4] font-semibold text-[#20242d]">{schedule.name}</p>
          <p className="text-xs leading-[1.4] text-[#8f99a7]">
            {schedule.brief?.brand_name ?? 'Brief dihapus'} · {schedule.category?.value_param ?? '-'}
          </p>
        </button>
        <span
          className={`shrink-0 rounded-xl border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
            schedule.is_active ? 'border-[#c8e9d4] bg-[#e7f4ec] text-[#149042]' : 'border-[#d9dde2] bg-[#f5f6f7] text-[#8a929b]'
          }`}
        >
          {schedule.is_active ? 'Aktif' : 'Berhenti'}
        </span>
        <ActionMenu isOpen={isMenuOpen} onToggle={onToggleMenu} items={menuItems} ariaLabel={`Menu ${schedule.name}`} />
      </div>

      <div className="flex w-full flex-col gap-1 text-sm text-[#6a7789]">
        <p>{repeatSummary(schedule)} WIB</p>
        <p className="text-xs">
          {schedule.next_publish_at ? `Tayang berikutnya: ${formatDateTime(schedule.next_publish_at)}` : 'Tidak ada tayang berikutnya'}
          {' · '}
          {manualCount === 0 ? 'Langsung tayang' : `${manualCount} akun manual perlu persetujuan`}
        </p>
        {schedule.theme && <p className="line-clamp-2 text-xs">Tema: {schedule.theme}</p>}
      </div>

      <div className="flex w-full flex-wrap gap-1.5">
        {accounts.map((account) => (
          <span key={account.id} className="flex items-center gap-1.5 rounded-lg bg-[#f7f8fc] py-1 pr-2 pl-1 text-xs text-[#20242d]">
            <AccountAvatar account={account} size="size-5" />
            <span className="max-w-[140px] truncate">{account.account_name}</span>
            <span className="text-[#8f99a7]">{account.platform?.value_param}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export default function MarketingSchedulePage() {
  return <BranchPage pageTitle="Jadwal Tayang">{(branch) => <ScheduleContent branchId={branch.id} />}</BranchPage>
}

function ScheduleContent({ branchId }: { branchId: string }) {
  const navigate = useNavigate()
  const schedules = useMarketingSchedules(branchId)
  const setActive = useSetMarketingScheduleActive()
  const deleteSchedule = useDeleteMarketingSchedule()
  const publicationAction = usePublicationAction()

  // rentang kalender dihitung sekali per kunjungan halaman (datanya diperbarui otomatis tiap 30 detik)
  const [range] = useState(() => {
    const now = Date.now()
    return {
      from: new Date(now - DAY_MS).toISOString(),
      to: new Date(now + UPCOMING_DAYS * DAY_MS).toISOString(),
    }
  })
  const upcoming = useMarketingPublications({ company_id: branchId, ...range })
  const [historyRange] = useState(() => {
    const now = Date.now()
    return { from: new Date(now - HISTORY_DAYS * DAY_MS).toISOString(), to: new Date(now).toISOString() }
  })
  const history = useMarketingPublications({ company_id: branchId, ...historyRange })

  const [tab, setTab] = useState<PageTab>('publications')
  const categories = useContentCategories(branchId)
  const categoryList = categories.data?.data ?? []
  const [publicationSearch, setPublicationSearch] = useState('')
  const [publicationCategory, setPublicationCategory] = useState(ALL_CATEGORIES)
  const [publicationFilter, setPublicationFilter] = useState<PublicationFilter>('all')
  const [scheduleSearch, setScheduleSearch] = useState('')
  const [scheduleCategory, setScheduleCategory] = useState(ALL_CATEGORIES)
  const [scheduleFilter, setScheduleFilter] = useState<ScheduleFilter>('all')
  const [formTarget, setFormTarget] = useState<ScheduleFormTarget | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<MarketingSchedule | null>(null)
  // tayang yang akan dihapus dari daftar: satu baris, atau semua yang tampil di filter ini
  const [removeTarget, setRemoveTarget] = useState<{ ids: string[]; label: string } | null>(null)
  const [markTarget, setMarkTarget] = useState<MarketingPublication | null>(null)
  const [permalink, setPermalink] = useState('')
  const [dialogError, setDialogError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [toast, setToast] = useState<{
    message: string
    description: string
  } | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const scheduleList = schedules.data?.data ?? []
  const upcomingList = useMemo(() => (upcoming.data?.data ?? []).filter((publication) => publication.status !== 'cancelled'), [upcoming.data])
  // riwayat: yang terbaru di atas
  const historyList = useMemo(
    () =>
      (history.data?.data ?? [])
        .filter((publication) => publication.status !== 'cancelled')
        .sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()),
    [history.data],
  )
  // tab Akan Tayang & Riwayat memakai filter yang sama, datanya saja yang berbeda
  const isHistory = tab === 'history'
  const publications = isHistory ? history : upcoming
  const allPublications = isHistory ? historyList : upcomingList
  const publicationCount = allPublications.length

  // kategori & pencarian dulu, lalu status: jumlah di tombol status mengikuti kategori & pencarian yang dipilih
  const searchedPublications = useMemo(() => {
    const keyword = publicationSearch.trim().toLowerCase()
    return allPublications.filter(
      (publication) =>
        (publicationCategory === ALL_CATEGORIES || publication.content?.category_id === publicationCategory) &&
        (!keyword ||
          [publication.account?.account_name, publication.account?.username, publication.schedule?.name, publication.content?.prompt].some((text) =>
            text?.toLowerCase().includes(keyword),
          )),
    )
  }, [allPublications, publicationCategory, publicationSearch])
  const publicationCounts = useMemo(() => {
    const counts: Record<PublicationFilter, number> = {
      all: searchedPublications.length,
      scheduled: 0,
      published: 0,
      failed: 0,
      skipped: 0,
      manual: 0,
    }
    for (const publication of searchedPublications) counts[publicationBucket(publication)] += 1
    return counts
  }, [searchedPublications])
  const groupedPublications = useMemo(() => {
    const groups = new Map<string, MarketingPublication[]>()
    for (const publication of searchedPublications) {
      if (publicationFilter !== 'all' && publicationBucket(publication) !== publicationFilter) continue
      const key = dayKey(publication.scheduled_at)
      groups.set(key, [...(groups.get(key) ?? []), publication])
    }
    return [...groups]
  }, [searchedPublications, publicationFilter])

  const visibleDeletableIds = groupedPublications.flatMap(([, items]) => items.filter(isDeletable).map((publication) => publication.id))

  const searchedSchedules = scheduleList.filter(
    (schedule) =>
      (scheduleCategory === ALL_CATEGORIES || schedule.category_id === scheduleCategory) &&
      (!scheduleSearch.trim() || schedule.name.toLowerCase().includes(scheduleSearch.trim().toLowerCase())),
  )
  const scheduleCounts: Record<ScheduleFilter, number> = {
    all: searchedSchedules.length,
    active: searchedSchedules.filter((schedule) => schedule.is_active).length,
    stopped: searchedSchedules.filter((schedule) => !schedule.is_active).length,
  }
  const visibleSchedules = searchedSchedules.filter(
    (schedule) => scheduleFilter === 'all' || (scheduleFilter === 'active' ? schedule.is_active : !schedule.is_active),
  )
  const publicationFiltered = publicationFilter !== 'all' || publicationCategory !== ALL_CATEGORIES || publicationSearch.trim() !== ''
  const scheduleFiltered = scheduleFilter !== 'all' || scheduleCategory !== ALL_CATEGORIES || scheduleSearch.trim() !== ''
  const tabs: { key: PageTab; label: string; count: number }[] = [
    { key: 'publications', label: `Akan Tayang (${UPCOMING_DAYS} hari)`, count: upcomingList.length },
    { key: 'history', label: `Riwayat (${HISTORY_DAYS} hari)`, count: historyList.length },
    { key: 'schedules', label: 'Jadwal', count: scheduleList.length },
  ]

  const openForm = (target: ScheduleFormTarget) => {
    setOpenMenuId(null)
    setFormKey((key) => key + 1)
    setFormTarget(target)
  }

  const runAction = (input: Parameters<typeof publicationAction.mutate>[0], success: { message: string; description: string }) => {
    setActionError(null)
    publicationAction.mutate(input, {
      onSuccess: () => setToast(success),
      onError: (error) => setActionError(getApiErrorMessage(error)),
    })
  }

  const toggleActive = (schedule: MarketingSchedule) => {
    setOpenMenuId(null)
    setActionError(null)
    setActive.mutate(
      { id: schedule.id, is_active: !schedule.is_active },
      {
        onSuccess: () =>
          setToast({
            message: schedule.is_active ? 'Jadwal dihentikan' : 'Jadwal diaktifkan',
            description: schedule.is_active ? 'Tayang yang belum terjadi dibatalkan.' : 'Konten dibuat lagi sebelum jam tayang berikutnya.',
          }),
        onError: (error) => setActionError(getApiErrorMessage(error)),
      },
    )
  }

  const copyCaption = async (publication: MarketingPublication) => {
    try {
      await navigator.clipboard.writeText(publication.content?.caption ?? '')
      setToast({
        message: 'Caption disalin',
        description: 'Tempel saat mengunggah di aplikasinya.',
      })
    } catch {
      setActionError('Caption gagal disalin. Salin dari menu Konten.')
    }
  }

  return (
    <>
      <div className="flex w-full flex-col gap-6 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        {toast && <SuccessToast message={toast.message} description={toast.description} onClose={closeToast} />}

        <PageHeader
          title="Jadwal Tayang"
          description="AI membuat konten sebelum jam tayang, lalu Luma memostingnya ke akun yang kamu izinkan."
          actionLabel="Buat Jadwal"
          onAction={() => openForm({ mode: 'create' })}
        />

        {actionError && <p className="w-full rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3 text-xs text-[#c83e50]">{actionError}</p>}

        <div role="tablist" className="flex w-full gap-2 overflow-x-auto [scrollbar-width:none]">
          {tabs.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={tab === item.key}
              onClick={() => setTab(item.key)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm ${
                tab === item.key
                  ? 'border-[#4e5bd6] bg-[#f6f7fe] font-medium text-[#4e5bd6]'
                  : 'border-[#e9e9ea] bg-white text-[#20242d] hover:border-[#c7c9ce]'
              }`}
            >
              {item.label}
              <span className="rounded-md bg-[#f2f3f5] px-1.5 text-xs text-[#6a7789]">{item.count}</span>
            </button>
          ))}
        </div>

        {(tab === 'publications' || tab === 'history') && (
          <section role="tabpanel" className="flex w-full flex-col gap-3">
            {publicationCount > 0 && (
              <>
                <FilterBar
                  search={publicationSearch}
                  onSearch={setPublicationSearch}
                  searchPlaceholder="Cari akun, jadwal, atau ide konten"
                  category={publicationCategory}
                  onCategory={setPublicationCategory}
                  categories={categoryList}
                />
                <FilterChips options={PUBLICATION_FILTERS} value={publicationFilter} counts={publicationCounts} onChange={setPublicationFilter} />
                {['failed', 'skipped', 'published'].includes(publicationFilter) && visibleDeletableIds.length > 0 && (
                  <div className="flex w-full justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setDialogError(null)
                        setRemoveTarget({
                          ids: visibleDeletableIds,
                          label: `${visibleDeletableIds.length} tayang ${PUBLICATION_FILTERS.find((item) => item.key === publicationFilter)?.label.toLowerCase()}`,
                        })
                      }}
                      className="flex h-8 items-center gap-1.5 rounded-lg border border-[#f2c7ce] px-3 text-xs font-medium text-[#c83e50] hover:bg-[#fdedef]"
                    >
                      <Trash2 size={14} /> Hapus semua ({visibleDeletableIds.length})
                    </button>
                  </div>
                )}
              </>
            )}
            {publications.isLoading && <p className="py-6 text-center text-sm text-[#8f99a7]">Memuat jadwal tayang...</p>}
            {!publications.isLoading && publicationCount > 0 && groupedPublications.length === 0 && (
              <NoMatch
                label="Tidak ada tayang yang cocok dengan filter ini."
                onReset={
                  publicationFiltered
                    ? () => {
                        setPublicationSearch('')
                        setPublicationCategory(ALL_CATEGORIES)
                        setPublicationFilter('all')
                      }
                    : undefined
                }
              />
            )}
            {!publications.isLoading && publicationCount === 0 && (
              <MarketingEmptyCard
                icon={isHistory ? 'history' : 'calendar-clock'}
                title={isHistory ? 'Belum ada riwayat tayang' : 'Belum ada tayang'}
                description={
                  isHistory
                    ? `Postingan yang sudah lewat jam tayangnya dalam ${HISTORY_DAYS} hari terakhir muncul di sini, lengkap dengan status dan link post.`
                    : 'Konten disiapkan AI sebelum jam tayang (±2 jam bila semua akunnya Otomatis, ±24 jam bila ada akun Manual yang perlu disetujui) dan muncul di sini.'
                }
              />
            )}
            {groupedPublications.map(([key, items]) => (
              <div key={key} className="flex w-full flex-col gap-2">
                <p className="text-xs font-medium text-[#6a7789]">{formatDayLabel(items[0]!.scheduled_at)}</p>
                {items.map((publication) => (
                  <PublicationRow
                    key={publication.id}
                    publication={publication}
                    busy={publicationAction.isPending}
                    onReview={() => navigate('/pemasaran/konten')}
                    onCopyCaption={() => void copyCaption(publication)}
                    onRetry={() =>
                      runAction(
                        { action: 'retry', id: publication.id },
                        {
                          message: 'Dijadwalkan ulang',
                          description: 'Luma mencoba memosting lagi dalam beberapa saat.',
                        },
                      )
                    }
                    onCancel={() =>
                      runAction(
                        { action: 'cancel', id: publication.id },
                        {
                          message: 'Tayang dibatalkan',
                          description: `${publication.account?.account_name ?? 'Akun'} tidak akan diposting.`,
                        },
                      )
                    }
                    onMarkPublished={() => {
                      setDialogError(null)
                      setPermalink('')
                      setMarkTarget(publication)
                    }}
                    onDelete={() => {
                      setDialogError(null)
                      setRemoveTarget({
                        ids: [publication.id],
                        label: `tayang ${publication.account?.account_name ?? ''} (${formatDateTime(publication.scheduled_at)})`,
                      })
                    }}
                  />
                ))}
              </div>
            ))}
          </section>
        )}

        {tab === 'schedules' && (
          <section role="tabpanel" className="flex w-full flex-col gap-3">
            {scheduleList.length > 0 && (
              <>
                <FilterBar
                  search={scheduleSearch}
                  onSearch={setScheduleSearch}
                  searchPlaceholder="Cari nama jadwal"
                  category={scheduleCategory}
                  onCategory={setScheduleCategory}
                  categories={categoryList}
                />
                <FilterChips options={SCHEDULE_FILTERS} value={scheduleFilter} counts={scheduleCounts} onChange={setScheduleFilter} />
              </>
            )}
            {schedules.isLoading && <p className="py-6 text-center text-sm text-[#8f99a7]">Memuat jadwal...</p>}
            {!schedules.isLoading && scheduleList.length > 0 && visibleSchedules.length === 0 && (
              <NoMatch
                label="Tidak ada jadwal yang cocok dengan filter ini."
                onReset={
                  scheduleFiltered
                    ? () => {
                        setScheduleSearch('')
                        setScheduleCategory(ALL_CATEGORIES)
                        setScheduleFilter('all')
                      }
                    : undefined
                }
              />
            )}
            {!schedules.isLoading && scheduleList.length === 0 && (
              <MarketingEmptyCard
                icon="calendar-plus"
                title="Belum ada jadwal"
                description="Pilih brief, akun yang boleh tayang, dan jam tayangnya. Kontennya dibuat otomatis oleh AI."
              />
            )}
            <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
              {visibleSchedules.map((schedule) => (
                <ScheduleCard
                  key={schedule.id}
                  schedule={schedule}
                  isMenuOpen={openMenuId === schedule.id}
                  onToggleMenu={() => setOpenMenuId((current) => (current === schedule.id ? null : schedule.id))}
                  onEdit={() => openForm({ mode: 'edit', schedule })}
                  onToggleActive={() => toggleActive(schedule)}
                  onDelete={() => {
                    setOpenMenuId(null)
                    setDialogError(null)
                    setDeleteTarget(schedule)
                  }}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <ScheduleFormDrawer
        branchId={branchId}
        key={formKey}
        target={formTarget}
        onClose={() => setFormTarget(null)}
        onSaved={(schedule, isNew) => {
          setFormTarget(null)
          setTab('schedules')
          setToast({
            message: isNew ? 'Jadwal dibuat' : 'Jadwal diperbarui',
            description: schedule.next_publish_at
              ? `Tayang berikutnya ${formatDateTime(schedule.next_publish_at)} WIB. Konten disiapkan AI sebelum itu.`
              : schedule.name,
          })
        }}
      />

      <FormDialog
        open={markTarget !== null}
        title="Tandai Sudah Tayang"
        description="Untuk konten yang kamu unggah sendiri. Link post opsional."
        confirmText="Tandai"
        isLoading={publicationAction.isPending}
        error={dialogError}
        onSubmit={() => {
          if (!markTarget) return
          publicationAction.mutate(
            {
              action: 'mark-published',
              id: markTarget.id,
              permalink: permalink.trim(),
            },
            {
              onSuccess: () => {
                setMarkTarget(null)
                setToast({
                  message: 'Ditandai sudah tayang',
                  description: markTarget.account?.account_name ?? '',
                })
              },
              onError: (error) => setDialogError(getApiErrorMessage(error)),
            },
          )
        }}
        onClose={() => setMarkTarget(null)}
      >
        <TextField
          autoFocus
          value={permalink}
          onChange={(event) => setPermalink(event.target.value)}
          placeholder="https://www.tiktok.com/@akun/..."
          sx={dialogInputSx}
          fullWidth
        />
      </FormDialog>

      <CustomConfirmModal
        open={removeTarget !== null}
        title="Hapus dari Daftar?"
        description={
          <>
            <span className="font-medium">{removeTarget?.label}</span> dihapus dari daftar tayang. Postingan yang sudah tayang di Instagram, Facebook,
            atau TikTok tidak ikut terhapus.
            {dialogError && <span className="mt-2 block text-[#c83e50]">{dialogError}</span>}
          </>
        }
        icon={<Trash2 size={22} />}
        confirmText="Ya, Hapus"
        isLoading={publicationAction.isPending}
        onConfirm={() => {
          if (!removeTarget) return
          publicationAction.mutate(
            { action: 'delete', ids: removeTarget.ids },
            {
              onSuccess: () => {
                setRemoveTarget(null)
                setToast({ message: 'Dihapus dari daftar', description: `${removeTarget.ids.length} tayang dihapus.` })
              },
              onError: (error) => setDialogError(getApiErrorMessage(error)),
            },
          )
        }}
        onCancel={() => setRemoveTarget(null)}
      />

      <CustomConfirmModal
        open={deleteTarget !== null}
        title="Hapus Jadwal?"
        description={
          <>
            Jadwal <span className="font-medium">{deleteTarget?.name}</span> dihapus dan tayang yang belum terjadi dibatalkan. Konten yang sudah
            dibuat tetap ada di menu Konten.
            {dialogError && <span className="mt-2 block text-[#c83e50]">{dialogError}</span>}
          </>
        }
        icon={<Trash2 size={22} />}
        confirmText="Ya, Hapus"
        isLoading={deleteSchedule.isPending}
        onConfirm={() => {
          if (!deleteTarget) return
          deleteSchedule.mutate(deleteTarget.id, {
            onSuccess: () => {
              setDeleteTarget(null)
              setToast({
                message: 'Jadwal dihapus',
                description: deleteTarget.name,
              })
            },
            onError: (error) => setDialogError(getApiErrorMessage(error)),
          })
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  )
}
