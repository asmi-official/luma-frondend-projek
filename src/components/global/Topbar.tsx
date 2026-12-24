import { CircleQuestionMark } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useProfile } from '../../api/auth'
import { useAccess } from '../../hooks/useAccess'
import MenuIcon from '../../icon/MenuIcon'
import NotificationBell from '../notifikasi/NotificationBell'
import { guidePath, topicIdOfPage } from '../panduan/guide'
import UserAvatar from './UserAvatar'

type TopbarProps = {
  pageTitle: string
  onMenuClick: () => void
}

export default function Topbar({ pageTitle, onMenuClick }: TopbarProps) {
  const { data } = useProfile()
  const { menus } = useAccess()
  const { pathname } = useLocation()
  const userName = data?.data.full_name ?? ''
  const userRole = data?.data.role ?? ''

  return (
    <header className="flex w-full items-center justify-between gap-3 border-b border-[#f0f1f5] bg-white px-4 py-2 lg:px-7">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Buka menu"
          className="mr-1 flex size-9 shrink-0 items-center justify-center rounded-lg text-[#6a7789] hover:bg-[#f7f8fc] lg:hidden"
        >
          <MenuIcon size={20} />
        </button>
        {/* Phones show only the page title, on one line */}
        <span className="hidden text-[13px] font-medium text-[#8f99a7] sm:inline">Luma</span>
        <span className="hidden text-base text-[#d0d5dc] sm:inline">/</span>
        <span className="truncate text-[13px] font-semibold whitespace-nowrap text-[#20242d]">{pageTitle}</span>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <Link
          to={guidePath(topicIdOfPage(menus, pathname))}
          aria-label="Panduan halaman ini"
          title="Panduan halaman ini"
          className="flex size-9 items-center justify-center rounded-lg bg-[#f7f8fc] text-[#6a7789] hover:bg-[#eef0f5]"
        >
          <CircleQuestionMark size={18} strokeWidth={1.5} />
        </Link>
        <NotificationBell />

        <Link
          to="/profil"
          aria-label={userName ? `Profil ${userName} (${userRole})` : 'Profil'}
          title={userName ? `${userName} · ${userRole}` : undefined}
          className="flex items-center gap-2.5 rounded-xl px-1 py-1.5 no-underline hover:bg-[#f7f8fc] md:px-3"
        >
          <UserAvatar name={userName} photoUrl={data?.data.photo_url} className="size-8 text-[13px]" />
          {/* Phones: avatar initial only, so the name never wraps the top bar */}
          <span className="hidden max-w-[180px] flex-col items-start text-left md:flex">
            <span className="w-full truncate text-[13px] font-semibold leading-[1.25] whitespace-nowrap text-[#20242d]">
              {userName}
            </span>
            <span className="text-[11px] leading-[1.25] text-[#8f99a7]">{userRole}</span>
          </span>
        </Link>
      </div>
    </header>
  )
}
