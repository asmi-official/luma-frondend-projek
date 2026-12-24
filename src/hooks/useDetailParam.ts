import { useQuery, type QueryKey, type UseQueryOptions } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { COPY_PARAM, DETAIL_PARAM } from '../lib/notificationLink'

/** Id in the address of what to open on this page, set by a notification, and how to take it out again */
export function useDetailParam(name: typeof DETAIL_PARAM | typeof COPY_PARAM = DETAIL_PARAM) {
  const [searchParams, setSearchParams] = useSearchParams()
  const clear = useCallback(
    () =>
      setSearchParams(
        (params) => {
          params.delete(name)
          return params
        },
        { replace: true },
      ),
    [name, setSearchParams],
  )
  return [searchParams.get(name), clear] as const
}

/** The copy form of a list page: opened by a button, or by a notification, which also shows its report in the form */
export function useCopyForm<T>(allItems: T) {
  const [picked, setPicked] = useState<T | null>(null)
  const [reportId, clearReportId] = useDetailParam(COPY_PARAM)
  const close = () => {
    setPicked(null)
    if (reportId) clearReportId()
  }
  return { target: picked ?? (reportId ? allItems : null), reportId, open: setPicked, close }
}

/**
 * The row shown in the detail drawer of a list page: the one picked in the list, or the one a notification
 * leads to. That one is fetched by its id, because it can be on another page of the list or filtered out.
 */
export function useDetailView<T, K extends QueryKey>(linkedOptions: (id: string) => Pick<UseQueryOptions<T, Error, T, K>, 'queryKey' | 'queryFn'>) {
  const [picked, setPicked] = useState<T | null>(null)
  const [linkedId, clearLinkedId] = useDetailParam()
  const linked = useQuery({ ...linkedOptions(linkedId ?? ''), enabled: linkedId !== null, retry: 1 })

  const setView = (next: T | null) => {
    setPicked(next)
    if (!next && linkedId) clearLinkedId()
  }
  const isMissing = linkedId !== null && linked.isError
  return { view: picked ?? (linkedId && !isMissing ? (linked.data ?? null) : null), setView, isMissing, dismissMissing: clearLinkedId }
}
