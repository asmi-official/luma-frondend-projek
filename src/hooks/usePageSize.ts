import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useIsMobile } from './useIsMobile'

export const PAGE_SIZES = [20, 50, 100] as const
export type PageSize = (typeof PAGE_SIZES)[number]

type PageSizeState = { pageSize: PageSize; setPageSize: (pageSize: PageSize) => void }

/** One choice for every list, remembered on this device; <Pagination> changes it */
export const usePageSizeStore = create<PageSizeState>()(
  persist((set) => ({ pageSize: PAGE_SIZES[0], setPageSize: (pageSize) => set({ pageSize }) }), { name: 'page_size' }),
)

/** Rows per page of a list. Phones always load the smallest page while scrolling. */
export function usePageSize(): PageSize {
  const pageSize = usePageSizeStore((state) => state.pageSize)
  return useIsMobile() || !PAGE_SIZES.includes(pageSize) ? PAGE_SIZES[0] : pageSize
}
