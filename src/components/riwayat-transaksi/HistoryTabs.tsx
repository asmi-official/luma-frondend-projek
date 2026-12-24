import { NavLink } from 'react-router-dom'
import { routeByLabel, SHIFT_REPORT_PATH } from '../../lib/menuAccess'

const TABS = [
  { to: routeByLabel['Riwayat Transaksi'], label: 'Transaksi' },
  { to: SHIFT_REPORT_PATH, label: 'Tutup Kasir' },
]

/** The two histories under this menu: the sales, and the cash reports of the cashiers */
export function HistoryTabs() {
  return (
    <nav aria-label="Riwayat" className="flex w-full gap-6 border-b border-[#ebedf1]">
      {TABS.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            `-mb-px border-b-2 px-1 pb-2.5 text-sm font-semibold no-underline ${
              isActive ? 'border-[#4e5bd6] text-[#4e5bd6]' : 'border-transparent text-[#6a7789] hover:text-[#20242d]'
            }`
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
