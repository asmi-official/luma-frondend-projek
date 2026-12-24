import { useEffect, useEffectEvent, useRef } from 'react'
import type { LoadMore } from '../../hooks/usePagedQuery'

type InfiniteScrollTriggerProps = {
  hasMore: boolean
  onLoadMore: () => void
  more?: LoadMore
}

/** End of a list that loads the next rows shortly before the user reaches it */
export default function InfiniteScrollTrigger({ hasMore, onLoadMore, more }: InfiniteScrollTriggerProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isWaiting = hasMore && !more?.isLoading && !more?.isError
  const loadMore = useEffectEvent(onLoadMore)

  // Watched again after every load: a short page may leave the end of the list on screen
  useEffect(() => {
    if (!isWaiting || !ref.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      loadMore()
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  })

  return (
    <div className="relative flex w-full justify-center text-[13px] text-[#6a7789]">
      {/* Reaches up into the list, so loading starts before its end is visible */}
      <div ref={ref} aria-hidden className="pointer-events-none absolute bottom-0 h-[400px] w-px" />
      {more?.isError ? (
        <button type="button" onClick={more.retry} className="min-h-11 px-3 font-medium text-[#4e5bd6]">
          Gagal memuat, coba lagi
        </button>
      ) : (
        hasMore && (
          <p role="status" className="py-3">
            Memuat…
          </p>
        )
      )}
    </div>
  )
}
