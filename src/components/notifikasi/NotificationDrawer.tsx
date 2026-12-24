import { CheckCheck } from 'lucide-react'
import { useReadNotifications, type AppNotification, type useNotifications } from '../../api/notification'
import BellIcon from '../../icon/BellIcon'
import { getDaysAgo } from '../../utils/relativeTime'
import DrawerPanel from '../global/DrawerPanel'
import EmptyState from '../global/EmptyState'
import InfiniteScrollTrigger from '../global/InfiniteScrollTrigger'
import NotificationRow from './NotificationRow'

const DAY_GROUPS = [
  { label: 'Hari ini', includes: (daysAgo: number) => daysAgo <= 0 },
  { label: 'Kemarin', includes: (daysAgo: number) => daysAgo === 1 },
  { label: 'Sebelumnya', includes: (daysAgo: number) => daysAgo > 1 },
]

type NotificationDrawerProps = {
  open: boolean
  onClose: () => void
  query: ReturnType<typeof useNotifications>
  onOpen: (notification: AppNotification) => void
}

export default function NotificationDrawer({ open, onClose, query, onOpen }: NotificationDrawerProps) {
  const readNotifications = useReadNotifications()
  const { data, isPending, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage, refetch } = query
  const unread = data?.unread ?? 0
  const groups = DAY_GROUPS.map(({ label, includes }) => ({
    label,
    rows: data?.notifications.filter((notification) => includes(getDaysAgo(notification.created_at))) ?? [],
  })).filter(({ rows }) => rows.length > 0)

  return (
    <DrawerPanel
      open={open}
      onClose={onClose}
      width={440}
      title="Notifikasi"
      description={unread > 0 ? `${unread} belum dibaca` : 'Kabar terbaru dari usaha Anda'}
      footer={
        unread > 0 && (
          <button
            type="button"
            onClick={() => readNotifications.mutate(undefined)}
            disabled={readNotifications.isPending}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#4e5bd6] bg-[#fdfeff] px-4 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc] disabled:opacity-60"
          >
            <CheckCheck size={16} />
            Tandai semua dibaca
          </button>
        )
      }
    >
      {groups.length > 0 && (
        <div className="flex flex-col gap-5 p-4 sm:p-6">
          {groups.map(({ label, rows }) => (
            <section key={label} className="flex flex-col gap-2">
              <h3 className="text-xs leading-[1.4] font-semibold text-[#8f99a7]">{label}</h3>
              {rows.map((notification) => (
                <NotificationRow key={notification.id} notification={notification} onOpen={onOpen} onRead={(id) => readNotifications.mutate([id])} />
              ))}
            </section>
          ))}
          <InfiniteScrollTrigger
            hasMore={hasNextPage}
            onLoadMore={() => void fetchNextPage()}
            more={{ isLoading: isFetchingNextPage, isError: isFetchNextPageError, retry: () => void fetchNextPage() }}
          />
        </div>
      )}
      {data && groups.length === 0 && (
        <EmptyState
          icon={<BellIcon size={24} />}
          title="Belum ada notifikasi"
          description="Kabar pembayaran, stok, promo, dan konten akan muncul di sini."
        />
      )}
      {isPending && (
        <p role="status" className="px-4 py-10 text-center text-[13px] text-[#6a7789]">
          Memuat…
        </p>
      )}
      {!data && !isPending && (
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
    </DrawerPanel>
  )
}
