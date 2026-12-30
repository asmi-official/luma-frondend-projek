import { Lock } from 'lucide-react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAccess } from '../../hooks/useAccess'
import { canOpenPath } from '../../lib/menuAccess'
import { BUYER_HOME_PATH } from '../../lib/publicPaths'
import DashboardLayout from './DashboardLayout'
import EmptyState from './EmptyState'

/** Shows a page only when the user's role has its menu. The backend refuses the data as well. */
export default function MenuRoute() {
  const { pathname } = useLocation()
  const { isLoading, isBuyer, menus } = useAccess()

  if (isLoading) {
    return (
      <DashboardLayout pageTitle="">
        <p className="py-10 text-center text-sm text-[#8f99a7]">Memuat...</p>
      </DashboardLayout>
    )
  }

  // A buyer has no business here, only the online shop
  if (isBuyer) return <Navigate to={BUYER_HOME_PATH} replace />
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
