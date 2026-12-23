import { Lock } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAccess } from '../../hooks/useAccess'
import { canOpenPath } from '../../lib/menuAccess'
import DashboardLayout from './DashboardLayout'
import EmptyState from './EmptyState'

/** Shows a page only when the user's role has its menu. The backend refuses the data as well. */
export default function MenuRoute() {
  const { pathname } = useLocation()
  const { isLoading, menus } = useAccess()

  if (isLoading) {
    return (
      <DashboardLayout pageTitle="">
        <p className="py-10 text-center text-sm text-[#8f99a7]">Memuat...</p>
      </DashboardLayout>
    )
  }

  if (canOpenPath(menus, pathname)) return <Outlet />

  return (
    <DashboardLayout pageTitle="Tidak ada akses">
      <EmptyState
        icon={<Lock size={22} />}
        title="Anda tidak punya akses ke menu ini"
        description="Minta Owner menambahkan menu ini ke role Anda kalau memang dibutuhkan."
        action={
          <Link to="/dashboard" className="text-sm font-semibold text-[#4e5bd6] no-underline">
            Kembali ke Dashboard
          </Link>
        }
      />
    </DashboardLayout>
  )
}
