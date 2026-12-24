import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { api } from '../lib/axios'
import { NOTIFICATIONS_QUERY_KEY } from './notification'

export const COPY_JOBS_QUERY_KEY = ['copy-jobs']
const POLL_INTERVAL_MS = 1500

export type CopyKind = 'PRODUCT' | 'CATEGORY'

/** A copy to other branches the server is still working on. `id` is also the id of its notification. */
export type RunningCopy = { id: string; kind: CopyKind; source_name?: string; progress: number }

/** What a copy did in one target branch. Only products can be left out because their category is missing there. */
export type CopyResult = {
  company_id: string
  company_name: string
  copied: number
  updated: number
  skipped: number
  without_category?: number
  missing_categories?: { name: string; products: number }[]
}

/** Asks again only while something is running, so an idle page makes no requests */
export function useRunningCopies(enabled = true) {
  return useQuery({
    queryKey: COPY_JOBS_QUERY_KEY,
    queryFn: async () => (await api.get<{ data: RunningCopy[] }>('/copy-jobs/running')).data.data,
    enabled,
    refetchInterval: ({ state }) => (state.data?.length ? POLL_INTERVAL_MS : false),
  })
}

/** Shows a copy that was just accepted right away; a small one can be finished before the first check */
export function useTrackStartedCopy() {
  const queryClient = useQueryClient()
  return useCallback(
    (copy: Omit<RunningCopy, 'progress'>) => {
      queryClient.setQueryData<RunningCopy[]>(COPY_JOBS_QUERY_KEY, (running = []) => [...running, { ...copy, progress: 0 }])
      void queryClient.invalidateQueries({ queryKey: COPY_JOBS_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY })
    },
    [queryClient],
  )
}
