import { CalendarClock, Upload } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { marketingContentsOptions } from '../../api/marketingContents'
import BranchPage from '../../components/global/BranchPage'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import { SuccessToast } from '../../components/global/SuccessToast'
import ContentCard from '../../components/pemasaran/ContentCard'
import ContentDetailDrawer from '../../components/pemasaran/ContentDetailDrawer'
import ContentFormDrawer from '../../components/pemasaran/ContentFormDrawer'
import MarketingEmptyCard from '../../components/pemasaran/MarketingEmptyCard'
import UploadContentDrawer from '../../components/pemasaran/UploadContentDrawer'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import { getApiErrorMessage } from '../../lib/apiError'
import type { MarketingContentStatus } from './types'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'

/** Status tabs; "Diproses" groups the two states the AI is still working in */
const STATUS_TABS: { key: string; label: string; statuses: MarketingContentStatus[] | null }[] = [
  { key: 'all', label: 'Semua', statuses: null },
  { key: 'draft', label: 'Perlu Ditinjau', statuses: ['draft'] },
  { key: 'running', label: 'Diproses', statuses: ['queued', 'generating'] },
  { key: 'approved', label: 'Disetujui', statuses: ['approved'] },
  { key: 'rejected', label: 'Ditolak', statuses: ['rejected'] },
  { key: 'failed', label: 'Gagal', statuses: ['failed'] },
]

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
  const [openForm, setOpenForm] = useState<'ai' | 'upload' | null>(null)
  // new key on every open: the form starts empty
  const [formKey, setFormKey] = useState(0)
  const [openContentId, setOpenContentId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; description: string } | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const showForm = (form: 'ai' | 'upload') => {
    setFormKey((key) => key + 1)
    setOpenForm(form)
  }
  const showNewest = () => {
    setOpenForm(null)
    setTab('all')
    setPage(1)
  }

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
          description="Konten buatan AI dan gambar yang kamu unggah sendiri untuk sosial media."
          actionLabel="Buat Konten"
          onAction={() => showForm('ai')}
        >
          <button
            type="button"
            onClick={() => showForm('upload')}
            aria-label="Unggah"
            title="Unggah gambar, slide, atau Story yang sudah jadi"
            className="flex h-10 items-center gap-2 rounded-lg border border-[#4e5bd6] px-3 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
          >
            <Upload size={18} />
            <span className="hidden whitespace-nowrap md:inline">Unggah</span>
          </button>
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
                : 'Klik Buat Konten supaya AI yang membuat, Unggah untuk gambar yang sudah jadi, atau Jadwal Tayang untuk konten rutin.'
            }
          />
        )}

        {contents.length > 0 && (
          <div className="grid w-full grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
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
        key={`ai-${formKey}`}
        open={openForm === 'ai'}
        onClose={() => setOpenForm(null)}
        onQueued={(created) => {
          showNewest()
          const isManual = created[0]?.is_manual
          setToast({
            message: `${created.length > 1 ? `${created.length} konten` : 'Konten'} ${isManual ? 'menunggu gambarmu' : 'sedang dibuat AI'}`,
            description: isManual
              ? 'Satu konten per platform. Salin briefnya, lalu unggah gambarnya.'
              : 'Satu konten per platform. Kartunya diperbarui sendiri saat gambar & caption siap.',
          })
          if (created[0]) setOpenContentId(created[0].id)
        }}
      />

      <UploadContentDrawer
        branchId={branchId}
        key={`upload-${formKey}`}
        open={openForm === 'upload'}
        onClose={() => setOpenForm(null)}
        onUploaded={(created, isLater) => {
          showNewest()
          setToast({
            message: isLater ? 'Konten dijadwalkan' : 'Konten diunggah',
            description: isLater
              ? `${created.length} konten tayang pada waktu yang kamu pilih. Pantau di Jadwal Tayang.`
              : 'Akun Otomatis diposting dalam beberapa menit. Pantau di Jadwal Tayang.',
          })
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
