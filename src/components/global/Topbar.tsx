import { useProfile } from '../../api/auth'
import BellIcon from '../../icon/BellIcon'
import ChevronDownSmallIcon from '../../icon/ChevronDownSmallIcon'
import MenuIcon from '../../icon/MenuIcon'

type TopbarProps = {
  pageTitle: string
  onMenuClick: () => void
}

export default function Topbar({ pageTitle, onMenuClick }: TopbarProps) {
  const { data } = useProfile()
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
        <button
          type="button"
          aria-label="Notifikasi"
          className="flex size-9 items-center justify-center rounded-lg bg-[#f7f8fc]"
        >
          <BellIcon size={18} className="text-[#6a7789]" />
        </button>

        <button
          type="button"
          aria-label={userName ? `${userName} (${userRole})` : 'Akun'}
          title={userName ? `${userName} · ${userRole}` : undefined}
          className="flex items-center gap-2.5 rounded-xl px-1 py-1.5 md:px-3"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#d9ddfc]">
            <span className="text-[13px] font-bold text-[#4e5bd6]">
              {userName ? userName.charAt(0).toUpperCase() : ''}
            </span>
          </span>
          {/* Phones: avatar initial only, so the name never wraps the top bar */}
          <span className="hidden max-w-[180px] flex-col items-start text-left md:flex">
            <span className="w-full truncate text-[13px] font-semibold leading-[1.25] whitespace-nowrap text-[#20242d]">
              {userName}
            </span>
            <span className="text-[11px] leading-[1.25] text-[#8f99a7]">{userRole}</span>
          </span>
          <ChevronDownSmallIcon size={14} className="hidden text-[#8f99a7] md:block" />
        </button>
      </div>
    </header>
  )
}
