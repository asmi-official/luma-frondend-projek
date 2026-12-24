import { hashKey, useQueries, useQuery, type QueryKey, type UseQueryOptions, type UseQueryResult } from '@tanstack/react-query'
import { useIsMobile } from './useIsMobile'

type ListResponse = { data: { id: string }[]; meta: { page: number; total: number; total_pages: number } }

/** For <Pagination more>: the state of the page being added at the bottom on mobile */
export type LoadMore = { isLoading: boolean; isError: boolean; retry: () => void }

/** Pages 1..n as one response; a row that moved to the next page in the meantime is shown once */
export function mergePages<R extends ListResponse>(pages: (R | undefined)[]): R | undefined {
  const missing = pages.indexOf(undefined)
  const loaded = (missing === -1 ? pages : pages.slice(0, missing)) as R[]
  const last = loaded.at(-1)
  if (!last || loaded.length === 1) return last
  return { ...last, data: [...new Map(loaded.flatMap((page) => page.data).map((row) => [row.id, row])).values()] }
}

/** Whether two query keys, each ending with the query object, differ only in page and page size */
export function isSameList(a: QueryKey, b: QueryKey) {
  const list = (key: QueryKey) => [...key.slice(0, -1), { ...(key.at(-1) as object), page: 0, limit: 0 }]
  return hashKey(list(a)) === hashKey(list(b))
}

function combine<R extends ListResponse>(results: UseQueryResult<R>[]) {
  const failed = results.slice(1).find((result) => result.isError && !result.data)
  return {
    data: mergePages(results.map((result) => result.data)),
    isLoading: results[0]?.isLoading ?? false,
    isError: results[0]?.isError ?? false,
    error: results[0]?.error ?? null,
    refetch: () => void Promise.all(results.map((result) => result.refetch())),
    more: {
      isLoading: results.slice(1).some((result) => result.isLoading),
      isError: failed !== undefined,
      retry: () => void failed?.refetch(),
    } satisfies LoadMore,
  }
}

const NO_MORE: LoadMore = { isLoading: false, isError: false, retry: () => {} }

/**
 * One page of a list on wide screens; on phones every page up to `page`, so <Pagination> can add the
 * next one while scrolling. Pages already loaded are not requested again.
 */
export function usePagedQuery<R extends ListResponse, K extends QueryKey>(options: (page: number) => UseQueryOptions<R, Error, R, K>, page: number) {
  const isMobile = useIsMobile()
  const current = options(page)
  const single = useQuery({
    ...current,
    enabled: isMobile ? false : current.enabled,
    // The previous page stays on screen while the next one loads, but never the rows of another filter or branch
    placeholderData:
      current.placeholderData ??
      ((previous: R | undefined, query?: { queryKey: QueryKey }) =>
        query && isSameList(query.queryKey, current.queryKey) ? previous : undefined),
  } as UseQueryOptions<R, Error, R, K>)
  const pages = useQueries({
    queries: isMobile ? Array.from({ length: page }, (_, i) => options(i + 1)) : [],
    combine: combine<R>,
  })

  if (isMobile) return pages
  const { data, isLoading, isError, error, refetch } = single
  return { data, isLoading, isError, error, refetch: () => void refetch(), more: NO_MORE }
}
