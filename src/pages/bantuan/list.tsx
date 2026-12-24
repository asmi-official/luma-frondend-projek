import { useMemo, useState } from 'react'
import { useCreateFeedback, feedbacksOptions, useFeedbacks, type FeedbackListQuery } from '../../api/feedback'
import emptyFeedbackImage from '../../assets/empty-feedback.png'
import { FeedbackDetailDrawer } from '../../components/bantuan/FeedbackDetailDrawer'
import { FeedbackFormDrawer } from '../../components/bantuan/FeedbackFormDrawer'
import { FeedbackTable } from '../../components/bantuan/FeedbackTable'
import { FEEDBACK_STATUS_STYLES } from '../../components/bantuan/feedbackStyles'
import AccentSummaryCard from '../../components/global/AccentSummaryCard'
import DashboardLayout from '../../components/global/DashboardLayout'
import EmptyState from '../../components/global/EmptyState'
import FilterDropdown from '../../components/global/FilterDropdown'
import ListToolbar, { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import { SuccessToast } from '../../components/global/SuccessToast'
import { useDetailParam } from '../../hooks/useDetailParam'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { getApiErrorMessage } from '../../lib/apiError'
import { lastDaysRange } from '../../utils/period'
import {
  FEEDBACK_STATUS_LABELS,
  FEEDBACK_TYPES,
  type FeedbackFormValues,
  type FeedbackStatus,
  type FeedbackType,
} from './types'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'


type PeriodFilter = '7d' | '30d' | '90d'
// 90 days is the longest range the API accepts
const PERIOD_DAYS: Record<PeriodFilter, number> = { '7d': 7, '30d': 30, '90d': 90 }
const PERIOD_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: '7d', label: '7 hari terakhir' },
  { value: '30d', label: '30 hari terakhir' },
  { value: '90d', label: '90 hari terakhir' },
]

const STATUSES = Object.keys(FEEDBACK_STATUS_LABELS) as FeedbackStatus[]
const STATUS_OPTIONS = STATUSES.map((status) => ({ value: status, label: FEEDBACK_STATUS_LABELS[status] }))
const TYPE_OPTIONS = (Object.keys(FEEDBACK_TYPES) as FeedbackType[]).map((type) => ({ value: type, label: FEEDBACK_TYPES[type].label }))

export default function FeedbackList() {
  const pageSize = usePageSize()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<FeedbackStatus | null>(null)
  const [type, setType] = useState<FeedbackType | null>(null)
  const [period, setPeriod] = useState<PeriodFilter | null>('30d')
  const [page, setPage] = useState(1)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [linkedId, clearLinkedId] = useDetailParam()
  const [showToast, setShowToast] = useState(false)
  const debouncedSearch = useDebouncedValue(search.trim())
  // The period counts back from when the page was opened, so the query key stays stable across renders
  const [openedAt] = useState(() => new Date())
  const createFeedback = useCreateFeedback()

  const listQuery = useMemo<FeedbackListQuery>(
    () => ({
      limit: pageSize,
      sort: 'created_at',
      order: 'desc',
      filter: [
        ...(status ? [{ key: 'status' as const, operator: 'equal' as const, value: status }] : []),
        ...(type ? [{ key: 'type' as const, operator: 'equal' as const, value: type }] : []),
      ],
      search: debouncedSearch || undefined,
      ...(period ? lastDaysRange(PERIOD_DAYS[period], openedAt) : {}),
    }),
    [pageSize, status, type, period, debouncedSearch, openedAt],
  )
  const { data, isLoading, isError, refetch, more } = usePagedQuery((page) => feedbacksOptions({ ...listQuery, page }), page)
  // Unfiltered count, only to tell "never sent a report" (empty state) apart from "nothing matches the filters"
  const { data: anyReport } = useFeedbacks({ page: 1, limit: 1 })
  const hasNoReports = anyReport?.meta.total === 0

  const rows = data?.data ?? []
  const total = data?.meta.total ?? 0
  const totalPages = Math.max(1, data?.meta.total_pages ?? 1)
  const currentPage = Math.min(page, totalPages)

  const resetPage =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value)
      setPage(1)
    }

  const closeDetail = () => {
    setSelectedId(null)
    if (linkedId) clearLinkedId()
  }

  const openForm = () => {
    createFeedback.reset()
    setIsFormOpen(true)
  }

  const submit = (values: FeedbackFormValues) => {
    const file = values.attachment?.file
    if (!values.type || !file) return
    createFeedback.mutate(
      { type: values.type, title: values.title.trim(), module: values.module, details: values.details.trim(), attachment: file },
      {
        onSuccess: () => {
          setIsFormOpen(false)
          setPage(1)
          setShowToast(true)
        },
      },
    )
  }

  return (
    <DashboardLayout pageTitle="Bantuan & Masukan">
      <div className="relative flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        {showToast && (
          <SuccessToast
            message="Feedback berhasil dikirim!"
            description="Terima kasih sudah membantu kami menyempurnakan LUMA."
            onClose={() => setShowToast(false)}
          />
        )}

        <PageHeader
          title="Bantuan & Masukan"
          description="Mengalami kendala atau punya ide untuk LUMA? Beri tahu kami agar kami dapat terus meningkatkan pengalaman bisnis Anda."
          actionLabel="Tambah Masukan"
          onAction={openForm}
        />

        {hasNoReports ? (
          <div className="rounded-xl border border-[#e7e9ed] bg-white">
            <EmptyState
              image={emptyFeedbackImage}
              title="Belum ada laporan"
              description="Anda menemukan masalah atau memiliki ide untuk LUMA? Anda dapat menyampaikannya kepada kami di sini."
            />
          </div>
        ) : (
          <>
            {/* phones: 2 columns, the fifth card takes the full last row instead of sitting alone */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5 [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1">
              {STATUSES.map((key) => {
                const style = FEEDBACK_STATUS_STYLES[key]
                const Icon = style.icon
                return (
                  <AccentSummaryCard
                    key={key}
                    label={FEEDBACK_STATUS_LABELS[key]}
                    value={data ? String(data[`count_${key}`]) : '–'}
                    description="laporan"
                    accentColor={style.accent}
                    iconBg={style.bubble}
                    icon={<Icon size={18} color={style.iconColor} />}
                  />
                )
              })}
            </div>

            <ListToolbar search={<ToolbarSearch value={search} onChange={resetPage(setSearch)} placeholder="Cari ID, judul, atau modul..." />}>
              <FilterDropdown allLabel="Semua Status" options={STATUS_OPTIONS} value={status} onChange={resetPage(setStatus)} icon="list-filter" />
              <FilterDropdown allLabel="Semua Kategori" options={TYPE_OPTIONS} value={type} onChange={resetPage(setType)} icon="tag" />
              <FilterDropdown allLabel="Semua waktu" options={PERIOD_OPTIONS} value={period} onChange={resetPage(setPeriod)} icon="calendar" />
            </ListToolbar>

            {isLoading ? (
              <p className="rounded-xl border border-[#ebedf1] bg-white py-14 text-center text-sm text-[#8f99a7]">Memuat laporan...</p>
            ) : isError ? (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-[#ebedf1] bg-white py-14 text-center">
                <p className="text-sm text-[#d1293d]">Daftar laporan gagal dimuat.</p>
                <button type="button" onClick={() => refetch()} className="text-sm font-semibold text-[#4e5bd6] hover:underline">
                  Coba lagi
                </button>
              </div>
            ) : (
              <FeedbackTable rows={rows} onView={(feedback) => setSelectedId(feedback.id)} />
            )}

            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onChange={setPage}
              rangeStart={total ? (currentPage - 1) * pageSize + 1 : 0}
              rangeEnd={Math.min(currentPage * pageSize, total)}
              totalItems={total}
              itemLabel="laporan"
              more={more}
            />
          </>
        )}
      </div>

      {isFormOpen && (
        <FeedbackFormDrawer
          open
          onClose={() => setIsFormOpen(false)}
          onSubmit={submit}
          isSubmitting={createFeedback.isPending}
          error={createFeedback.isError ? getApiErrorMessage(createFeedback.error, 'Feedback gagal dikirim. Silakan coba lagi.') : null}
        />
      )}
      <FeedbackDetailDrawer feedbackId={selectedId ?? linkedId} onClose={closeDetail} />
    </DashboardLayout>
  )
}
