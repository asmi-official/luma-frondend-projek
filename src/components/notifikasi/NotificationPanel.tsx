import { useReadNotifications, type AppNotification, type useNotifications } from '../../api/notification'
import BellIcon from '../../icon/BellIcon'
import EmptyState from '../global/EmptyState'
import InfiniteScrollTrigger from '../global/InfiniteScrollTrigger'
import NotificationRow from './NotificationRow'

type NotificationPanelProps = {
  query: ReturnType<typeof useNotifications>
  onOpen: (notification: AppNotification) => void
}

export default function NotificationPanel({ query, onOpen }: NotificationPanelProps) {
  const readNotifications = useReadNotifications()
  const { data, isPending, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage, refetch } = query

  return (
    <div className="flex max-h-[min(560px,calc(100dvh-80px))] flex-col bg-white">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#ebedf1] px-4 py-3">
        <h2 className="text-sm font-semibold text-[#20242d]">Notifikasi</h2>
        {data && data.unread > 0 && (
          <button
            type="button"
            onClick={() => readNotifications.mutate(undefined)}
            disabled={readNotifications.isPending}
            className="min-h-8 text-xs font-medium text-[#4e5bd6] hover:underline disabled:opacity-60"
          >
            Tandai semua dibaca
          </button>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {data?.notifications.map((notification) => (
          <NotificationRow key={notification.id} notification={notification} onOpen={onOpen} />
        ))}
        {data?.notifications.length === 0 && (
          <EmptyState
            icon={<BellIcon size={24} />}
            title="Belum ada notifikasi"
            description="Kabar pembayaran, stok, promo, dan konten akan muncul di sini."
          />
        )}
        {data ? (
          <InfiniteScrollTrigger
            hasMore={hasNextPage}
            onLoadMore={() => void fetchNextPage()}
            more={{ isLoading: isFetchingNextPage, isError: isFetchNextPageError, retry: () => void fetchNextPage() }}
          />
        ) : isPending ? (
          <p role="status" className="px-4 py-10 text-center text-[13px] text-[#6a7789]">
            Memuat…
          </p>
        ) : (
          <EmptyState
            icon={<BellIcon size={24} />}
            title="Notifikasi gagal dimuat"
            description="Periksa koneksi internet, lalu coba lagi."
            action={
              <button type="button" onClick={() => void refetch()} className="min-h-10 px-3 text-[13px] font-medium text-[#4e5bd6]">
                Coba lagi
              </button>
            }
          />
        )}
      </div>
    </div>
  )
}
