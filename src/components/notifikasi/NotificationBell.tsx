import { useState } from 'react'
import Popover from '@mui/material/Popover'
import { useNavigate } from 'react-router-dom'
import { useNotifications, useReadNotifications, type AppNotification } from '../../api/notification'
import BellIcon from '../../icon/BellIcon'
import { routeByLabel } from '../../lib/menuAccess'
import { useBranchStore } from '../../store/branchStore'
import NotificationPanel from './NotificationPanel'

const MAX_BADGE = 99

/** Bell in the top bar with the number of unread notifications; opens the list of them */
export default function NotificationBell() {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const query = useNotifications()
  const readNotifications = useReadNotifications()
  const setBranchId = useBranchStore((state) => state.setBranchId)
  const navigate = useNavigate()
  const unread = query.data?.unread ?? 0

  const openNotification = (notification: AppNotification) => {
    setAnchorEl(null)
    if (!notification.is_read) readNotifications.mutate([notification.id])
    // The page shows one branch, so it has to be the branch this is about
    if (notification.company_id) setBranchId(notification.company_id)
    const route = routeByLabel[notification.menu]
    if (route) navigate(route)
  }

  return (
    <>
      <button
        type="button"
        onClick={(event) => setAnchorEl(event.currentTarget)}
        aria-label={unread > 0 ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'}
        aria-haspopup="dialog"
        aria-expanded={anchorEl !== null}
        className="relative flex size-9 items-center justify-center rounded-lg bg-[#f7f8fc] hover:bg-[#eef0f5]"
      >
        <BellIcon size={18} className="text-[#6a7789]" />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-[#d64545] px-1 text-[10px] leading-none font-semibold text-white"
          >
            {unread > MAX_BADGE ? `${MAX_BADGE}+` : unread}
          </span>
        )}
      </button>

      <Popover
        open={anchorEl !== null}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': 'Notifikasi',
            sx: { mt: '8px', width: 'min(400px, calc(100vw - 32px))', borderRadius: '12px', border: '1px solid #eceef0', boxShadow: '0 8px 24px #20242d14' },
          },
        }}
      >
        <NotificationPanel query={query} onOpen={openNotification} />
      </Popover>
    </>
  )
}
