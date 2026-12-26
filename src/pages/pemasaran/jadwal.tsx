import { useCallback, useMemo, useState } from 'react'
import { useContentCategories } from '../../api/marketingContents'
import { useMarketingPublications, useMarketingSchedules } from '../../api/marketingSchedules'
import BranchPage from '../../components/global/BranchPage'
import DetailMissingNotice from '../../components/global/DetailMissingNotice'
import PageHeader from '../../components/global/PageHeader'
import { SuccessToast } from '../../components/global/SuccessToast'
import TextLink from '../../components/global/TextLink'
import PublicationsTab from '../../components/pemasaran/jadwal/PublicationsTab'
import { formatDateTime } from '../../components/pemasaran/jadwal/scheduleFormat'
import { HISTORY_DAYS, UPCOMING_DAYS, type ToastMessage } from '../../components/pemasaran/jadwal/schedulePage'
import SchedulesTab from '../../components/pemasaran/jadwal/SchedulesTab'
import { usePublicationFilters, useScheduleListFilters } from '../../components/pemasaran/jadwal/useScheduleFilters'
import ScheduleFormDrawer, { type ScheduleFormTarget } from '../../components/pemasaran/ScheduleFormDrawer'
import { useDetailParam } from '../../hooks/useDetailParam'
import type { MarketingPublication } from './types'

const DAY_MS = 24 * 60 * 60 * 1000

/** Upcoming posts and the schedules are separate tabs, so a long list of one never pushes the other out of sight */
type PageTab = 'publications' | 'history' | 'schedules'

/** Publications from now minus `before` days until now plus `after` days, without the cancelled ones */
function usePublicationRange(branchId: string, before: number, after: number) {
  // The range is set once per visit of the page; its data refreshes by itself every 30 seconds
  const [range] = useState(() => {
    const now = Date.now()
    return { from: new Date(now - before * DAY_MS).toISOString(), to: new Date(now + after * DAY_MS).toISOString() }
  })
  const { data, isLoading } = useMarketingPublications({ company_id: branchId, ...range })
  const list = useMemo(() => (data?.data ?? []).filter((publication) => publication.status !== 'cancelled'), [data])
  return { list, isLoading }
}

const newestFirst = (a: MarketingPublication, b: MarketingPublication) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()

export default function MarketingSchedulePage() {
  return <BranchPage pageTitle="Jadwal Tayang">{(branch) => <ScheduleContent branchId={branch.id} />}</BranchPage>
}

function ScheduleContent({ branchId }: { branchId: string }) {
  // From a notification: only that post, which has already gone out or failed
  const [linkedId, clearLinkedId] = useDetailParam()
  const [tab, setTab] = useState<PageTab>('publications')
  const shownTab = linkedId ? 'history' : tab
  const isHistory = shownTab === 'history'
  const upcoming = usePublicationRange(branchId, 1, UPCOMING_DAYS)
  const history = usePublicationRange(branchId, HISTORY_DAYS, 0)
  const historyList = useMemo(() => [...history.list].sort(newestFirst), [history.list])
  const linkedList = useMemo(() => history.list.filter((publication) => publication.id === linkedId), [history.list, linkedId])
  const publications = linkedId ? linkedList : isHistory ? historyList : upcoming.list
  const schedules = useMarketingSchedules(branchId)
  const scheduleList = schedules.data?.data ?? []
  const categories = useContentCategories(branchId).data?.data ?? []

  // The filters live here, so they stay when the user moves to another tab and back
  const publicationFilters = usePublicationFilters(publications)
  const scheduleFilters = useScheduleListFilters(scheduleList)

  const [formTarget, setFormTarget] = useState<ScheduleFormTarget | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [actionError, setActionError] = useState<string | null>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const tabs: { key: PageTab; label: string; days?: number; count: number }[] = [
    { key: 'publications', label: 'Akan Tayang', days: UPCOMING_DAYS, count: upcoming.list.length },
    { key: 'history', label: 'Riwayat', days: HISTORY_DAYS, count: historyList.length },
    { key: 'schedules', label: 'Jadwal', count: scheduleList.length },
  ]

  const openTab = (next: PageTab) => {
    setTab(next)
    if (linkedId) clearLinkedId()
  }

  const openForm = (target: ScheduleFormTarget) => {
    setFormKey((key) => key + 1)
    setFormTarget(target)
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
              aria-selected={shownTab === item.key}
              onClick={() => openTab(item.key)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm ${
                shownTab === item.key
                  ? 'border-[#4e5bd6] bg-[#f6f7fe] font-medium text-[#4e5bd6]'
                  : 'border-[#e9e9ea] bg-white text-[#20242d] hover:border-[#c7c9ce]'
              }`}
            >
              {item.label}
              {/* left out on phones, so all three tabs fit on the screen */}
              {item.days && <span className="hidden sm:inline">({item.days} hari)</span>}
              <span className="rounded-md bg-[#f2f3f5] px-1.5 text-xs text-[#6a7789]">{item.count}</span>
            </button>
          ))}
        </div>

        {linkedId && !history.isLoading && (linkedList.length === 0 ? (
          <DetailMissingNotice onClose={() => openTab('history')} />
        ) : (
          <TextLink onClick={() => openTab('history')} className="self-start">
            Tampilkan semua riwayat
          </TextLink>
        ))}

        {shownTab === 'schedules' ? (
          <SchedulesTab
            isLoading={schedules.isLoading}
            schedules={scheduleList}
            filters={scheduleFilters}
            categories={categories}
            onEdit={(schedule) => openForm({ mode: 'edit', schedule })}
            onError={setActionError}
            onDone={setToast}
          />
        ) : (
          <PublicationsTab
            isHistory={isHistory}
            isLoading={isHistory ? history.isLoading : upcoming.isLoading}
            publications={publications}
            filters={publicationFilters}
            categories={categories}
            onError={setActionError}
            onDone={setToast}
          />
        )}
      </div>

      <ScheduleFormDrawer
        branchId={branchId}
        key={formKey}
        target={formTarget}
        onClose={() => setFormTarget(null)}
        onSaved={(schedule, isNew) => {
          setFormTarget(null)
          openTab('schedules')
          setToast({
            message: isNew ? 'Jadwal dibuat' : 'Jadwal diperbarui',
            description: schedule.next_publish_at
              ? `Tayang berikutnya ${formatDateTime(schedule.next_publish_at)} WIB. Konten disiapkan AI sebelum itu.`
              : schedule.name,
          })
        }}
      />
    </>
  )
}
