import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCopyResults, useNotifications, useReadNotifications, type AppNotification } from '../../api/notification'
import { useRefreshAfterCopy } from '../../hooks/useRefreshAfterCopy'
import BellIcon from '../../icon/BellIcon'
import { routeByLabel, SHIFT_REPORT_PATH } from '../../lib/menuAccess'
import { useBranchStore } from '../../store/branchStore'
import CopyReportDialog from '../copy/CopyReportDialog'
import NotificationDrawer from './NotificationDrawer'

const MAX_BADGE = 99

/** Bell in the top bar with the number of unread notifications; opens the list of them */
export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false)
  const [report, setReport] = useState<AppNotification | null>(null)
  const reportResults = report && getCopyResults(report)
  const query = useNotifications()
  useRefreshAfterCopy()
  const readNotifications = useReadNotifications()
  const setBranchId = useBranchStore((state) => state.setBranchId)
  const navigate = useNavigate()
  const unread = query.data?.unread ?? 0

  const openNotification = (notification: AppNotification) => {
    setIsOpen(false)
    if (!notification.is_read) readNotifications.mutate([notification.id])
    if (getCopyResults(notification)) return setReport(notification)
    // The page shows one branch, so it has to be the branch this is about
    if (notification.company_id) setBranchId(notification.company_id)
    const route = notification.type === 'SHIFT_DIFFERENCE' ? SHIFT_REPORT_PATH : routeByLabel[notification.menu]
    if (route) navigate(route)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={unread > 0 ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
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

      <NotificationDrawer open={isOpen} onClose={() => setIsOpen(false)} query={query} onOpen={openNotification} />
      {report && reportResults && <CopyReportDialog notification={report} results={reportResults} onClose={() => setReport(null)} />}
    </>
  )
}
