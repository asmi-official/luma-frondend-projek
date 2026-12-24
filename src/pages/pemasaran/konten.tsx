import { CalendarClock, Loader2, Play } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { marketingContentsOptions } from '../../api/marketingContents'
import BranchPage from '../../components/global/BranchPage'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import { SuccessToast } from '../../components/global/SuccessToast'
import ContentDetailDrawer from '../../components/pemasaran/ContentDetailDrawer'
import ContentFormDrawer from '../../components/pemasaran/ContentFormDrawer'
import MarketingEmptyCard from '../../components/pemasaran/MarketingEmptyCard'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import { getApiErrorMessage } from '../../lib/apiError'
import { MARKETING_CONTENT_STATUSES, type MarketingContent, type MarketingContentStatus } from './types'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'


/** "Sen, 7 Des · 10:00" in WIB */
const formatPublishAt = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })

/** Status tabs; "Diproses" groups the two states the AI is still working in */
const STATUS_TABS: { key: string; label: string; statuses: MarketingContentStatus[] | null }[] = [
  { key: 'all', label: 'Semua', statuses: null },
  { key: 'draft', label: 'Perlu Ditinjau', statuses: ['draft'] },
  { key: 'running', label: 'Diproses', statuses: ['queued', 'generating'] },
  { key: 'approved', label: 'Disetujui', statuses: ['approved'] },
  { key: 'rejected', label: 'Ditolak', statuses: ['rejected'] },
  { key: 'failed', label: 'Gagal', statuses: ['failed'] },
]

function ContentCard({ content, onOpen }: { content: MarketingContent; onOpen: () => void }) {
  const status = MARKETING_CONTENT_STATUSES[content.status]
  const isRunning = content.status === 'queued' || content.status === 'generating'

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full flex-col overflow-hidden rounded-2xl border border-[#ebedf1] bg-white text-left transition-shadow hover:shadow-[0_4px_16px_rgba(16,24,40,0.08)]"
    >
      <div className="relative aspect-[4/5] w-full bg-[#f7f8fc]">
        {isRunning ? (
          <span className="flex size-full flex-col items-center justify-center gap-2 text-xs text-[#4e5bd6]">
            <Loader2 size={22} className="animate-spin" />
            {content.status === 'queued' ? 'Menunggu antrean' : 'AI sedang membuat'}
          </span>
        ) : content.status === 'failed' ? (
          <span className="flex size-full flex-col items-center justify-center gap-2 px-4 text-center text-xs text-[#c83e50]">
            <DynamicLucideIcon name="circle-alert" size={22} />
            <span className="line-clamp-3">{content.error ?? 'Gagal dibuat'}</span>
          </span>
        ) : (
          (content.media_type === 'video' ? content.thumbnail_url : content.result_url) && (
            <img
              src={(content.media_type === 'video' ? content.thumbnail_url : content.result_url) ?? ''}
              alt=""
              loading="lazy"
              className="size-full object-cover"
            />
          )
        )}
        {content.media_type === 'video' && (
          <span className="absolute right-3 bottom-3 flex items-center gap-1 rounded-lg bg-black/60 px-2 py-0.5 text-xs font-medium text-white">
            <Play size={12} fill="currentColor" /> {content.duration_sec ?? 8} dtk
          </span>
        )}
        <span
          className="absolute top-3 left-3 rounded-xl border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap"
          style={{ backgroundColor: status.bg, borderColor: status.border, color: status.text }}
        >
          {status.label}
        </span>
      </div>
      <div className="flex w-full flex-col gap-1.5 p-4">
        <p className="truncate text-sm font-semibold text-[#20242d]">
          {content.brief?.brand_name ?? '-'} · {content.platform?.value_param ?? '-'}
        </p>
        <p className="truncate text-xs text-[#8f99a7]">
          {content.format?.description ?? content.format?.value_param} · {content.category?.value_param ?? '-'}
        </p>
        <p className="line-clamp-2 min-h-[36px] text-xs leading-[1.5] text-[#6a7789]">{content.caption ?? (content.prompt || 'AI sedang memilih ide konten')}</p>
        {content.scheduled_at && (
          <div className="flex flex-col gap-1 border-t border-[#f0f1f4] pt-2">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#20242d]">
              <CalendarClock size={13} className="shrink-0 text-[#4e5bd6]" />
              <span className="truncate">Tayang {formatPublishAt(content.scheduled_at)} WIB</span>
            </p>
            <p className="truncate text-xs text-[#8f99a7]">
              {content.publications.length > 0
                ? `Ke ${content.publications.map((publication) => publication.account?.account_name ?? 'akun dihapus').join(', ')}`
                : (content.schedule?.name ?? (content.schedule_id ? 'Jadwal dihapus' : 'Buat Konten'))}
            </p>
          </div>
        )}
      </div>
    </button>
  )
}

export default function MarketingContentPage() {
  return <BranchPage pageTitle="Konten">{(branch) => <ContentList branchId={branch.id} />}</BranchPage>
}

function ContentList({ branchId }: { branchId: string }) {
  const pageSize = usePageSize()
  const [tab, setTab] = useState('all')
  const [page, setPage] = useState(1)
  const statuses = STATUS_TABS.find((item) => item.key === tab)?.statuses ?? null
  const { data, isLoading, isError, error, more } = usePagedQuery((page) => marketingContentsOptions({
    company_id: branchId,
    status: statuses?.join(','),
    page,
    limit: pageSize,
  }), page)
  const navigate = useNavigate()
  const [formOpen, setFormOpen] = useState(false)
  // new key on every open: the form starts empty
  const [formKey, setFormKey] = useState(0)
  const [openContentId, setOpenContentId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; description: string } | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const contents = data?.data ?? []
  const countByStatus = data?.count_by_status ?? {}
  const totalAll = Object.values(countByStatus).reduce((sum, count) => sum + (count ?? 0), 0)
  const totalItems = data?.meta.total ?? 0
  const totalPages = Math.max(1, data?.meta.total_pages ?? 1)
  // the open content is taken from the (polled) list, so the drawer shows the AI result as soon as it is ready
  const openContent = contents.find((content) => content.id === openContentId) ?? null

  const tabCount = (tabStatuses: MarketingContentStatus[] | null) =>
    tabStatuses ? tabStatuses.reduce((sum, status) => sum + (countByStatus[status] ?? 0), 0) : totalAll

  return (
    <>
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        {toast && <SuccessToast message={toast.message} description={toast.description} onClose={closeToast} />}

        <PageHeader
          title="Konten"
          description="Dibuat AI dari Jadwal Tayang atau tombol Buat Konten. Akun Otomatis langsung diposting; konten untuk akun Manual menunggu kamu setujui."
          actionLabel="Buat Konten"
          onAction={() => {
            setFormKey((key) => key + 1)
            setFormOpen(true)
          }}
        >
          <button
            type="button"
            onClick={() => navigate('/pemasaran/jadwal')}
            aria-label="Jadwal Tayang"
            className="flex h-10 items-center gap-2 rounded-lg border border-[#4e5bd6] px-3 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
          >
            <CalendarClock size={18} />
            <span className="hidden whitespace-nowrap md:inline">Jadwal Tayang</span>
          </button>
        </PageHeader>

        {isError && (
          <div className="flex w-full items-start gap-3 rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3">
            <DynamicLucideIcon name="circle-alert" size={16} className="mt-0.5 shrink-0 text-[#c83e50]" />
            <p className="min-w-0 flex-1 text-xs leading-[1.6] text-[#c83e50]">{getApiErrorMessage(error)}</p>
          </div>
        )}

        {totalAll > 0 && (
          <div role="tablist" className="flex w-full gap-2 overflow-x-auto [scrollbar-width:none]">
            {STATUS_TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={tab === item.key}
                onClick={() => {
                  setTab(item.key)
                  setPage(1)
                }}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm ${
                  tab === item.key ? 'border-[#4e5bd6] bg-[#f6f7fe] font-medium text-[#4e5bd6]' : 'border-[#e9e9ea] bg-white text-[#20242d] hover:border-[#c7c9ce]'
                }`}
              >
                {item.label}
                <span className="rounded-md bg-[#f2f3f5] px-1.5 text-xs text-[#6a7789]">{tabCount(item.statuses)}</span>
              </button>
            ))}
          </div>
        )}

        {isLoading && <p className="w-full py-10 text-center text-sm text-[#8f99a7]">Memuat konten...</p>}

        {!isLoading && !isError && contents.length === 0 && (
          <MarketingEmptyCard
            icon="images"
            title={totalAll > 0 ? 'Tidak ada konten di sini' : 'Belum ada konten'}
            description={
              totalAll > 0
                ? 'Pilih status lain.'
                : 'Klik Buat Konten untuk sekali buat, atau buat Jadwal Tayang supaya AI membuat konten rutin. Gambar dan caption muncul di sini.'
            }
          />
        )}

        {contents.length > 0 && (
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {contents.map((content) => (
              <ContentCard key={content.id} content={content} onOpen={() => setOpenContentId(content.id)} />
            ))}
          </div>
        )}

        {totalItems > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={setPage}
            rangeStart={(page - 1) * pageSize + 1}
            rangeEnd={Math.min(page * pageSize, totalItems)}
            totalItems={totalItems}
            itemLabel="konten"
            more={more}
          />
        )}
      </div>

      <ContentFormDrawer
        branchId={branchId}
        key={formKey}
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onQueued={(created) => {
          setFormOpen(false)
          setTab('all')
          setPage(1)
          setToast({
            message: created.length > 1 ? `${created.length} konten sedang dibuat AI` : 'Konten sedang dibuat AI',
            description: 'Satu konten per platform. Kartunya diperbarui sendiri saat gambar & caption siap.',
          })
          if (created[0]) setOpenContentId(created[0].id)
        }}
      />

      <ContentDetailDrawer
        key={openContentId ?? 'none'}
        content={openContent}
        onClose={() => setOpenContentId(null)}
        onDone={(message) => setToast({ message: message.title, description: message.description })}
      />
    </>
  )
}
