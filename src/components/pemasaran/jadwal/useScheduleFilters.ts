import { useMemo, useState } from 'react'
import type { MarketingPublication, MarketingSchedule } from '../../../pages/pemasaran/types'
import { isDeletable, publicationBucket, type PublicationFilter } from './publicationStatus'
import { dayKey } from './scheduleFormat'

export const ALL_CATEGORIES = 'all'

export type ScheduleFilter = 'all' | 'active' | 'stopped'

export const SCHEDULE_FILTERS: { key: ScheduleFilter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'active', label: 'Aktif' },
  { key: 'stopped', label: 'Berhenti' },
]

/** Search text, category and status of one list */
function useFilterState<T extends string>(all: T) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(ALL_CATEGORIES)
  const [status, setStatus] = useState<T>(all)
  const reset = () => {
    setSearch('')
    setCategory(ALL_CATEGORIES)
    setStatus(all)
  }
  const isFiltered = status !== all || category !== ALL_CATEGORIES || search.trim() !== ''
  return { search, setSearch, category, setCategory, status, setStatus, reset, isFiltered }
}

/** Filters of Akan Tayang and Riwayat (shared by both), with the publications that match grouped per day */
export function usePublicationFilters(publications: MarketingPublication[]) {
  const filters = useFilterState<PublicationFilter>('all')
  const { search, category, status } = filters

  // category and search first, then status: the numbers on the status chips follow the chosen category and search
  const searched = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    return publications.filter(
      (publication) =>
        (category === ALL_CATEGORIES || publication.content?.category_id === category) &&
        (!keyword ||
          [publication.account?.account_name, publication.account?.username, publication.schedule?.name, publication.content?.prompt].some((text) =>
            text?.toLowerCase().includes(keyword),
          )),
    )
  }, [publications, category, search])
  const counts = useMemo(() => {
    const result: Record<PublicationFilter, number> = {
      all: searched.length,
      scheduled: 0,
      published: 0,
      failed: 0,
      skipped: 0,
      manual: 0,
    }
    for (const publication of searched) result[publicationBucket(publication)] += 1
    return result
  }, [searched])
  const groups = useMemo(() => {
    const byDay = new Map<string, MarketingPublication[]>()
    for (const publication of searched) {
      if (status !== 'all' && publicationBucket(publication) !== status) continue
      const key = dayKey(publication.scheduled_at)
      byDay.set(key, [...(byDay.get(key) ?? []), publication])
    }
    return [...byDay]
  }, [searched, status])

  const deletableIds = groups.flatMap(([, items]) => items.filter(isDeletable).map((publication) => publication.id))

  return { ...filters, counts, groups, deletableIds }
}

/** Filters of the Jadwal tab, with the schedules that match */
export function useScheduleListFilters(schedules: MarketingSchedule[]) {
  const filters = useFilterState<ScheduleFilter>('all')
  const { search, category, status } = filters

  const searched = schedules.filter(
    (schedule) =>
      (category === ALL_CATEGORIES || schedule.categories.some((item) => item.id === category)) &&
      (!search.trim() || schedule.name.toLowerCase().includes(search.trim().toLowerCase())),
  )
  const counts: Record<ScheduleFilter, number> = {
    all: searched.length,
    active: searched.filter((schedule) => schedule.is_active).length,
    stopped: searched.filter((schedule) => !schedule.is_active).length,
  }
  const visible = searched.filter(
    (schedule) => status === 'all' || (status === 'active' ? schedule.is_active : !schedule.is_active),
  )

  return { ...filters, counts, visible }
}
