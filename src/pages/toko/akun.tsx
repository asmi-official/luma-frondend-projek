import { LayoutDashboard, LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useProfile } from '../../api/auth'
import BuyerPage, { BuyerTitleBar } from '../../components/toko/BuyerPage'
import { useLogout } from '../../hooks/useLogout'
import { BUYER_HOME_PATH, BUYER_LOGIN_PATH } from '../../lib/publicPaths'

/** Who is signed in to the online shop, and signing out */
export default function BuyerAccount() {
  const { data } = useProfile()
  const logout = useLogout(BUYER_LOGIN_PATH)
  const profile = data?.data
  const row = 'flex h-14 w-full items-center gap-3 px-4 text-sm font-semibold'

  return (
    <BuyerPage header={<BuyerTitleBar title="Akun" backTo={BUYER_HOME_PATH} />}>
      <main className="mx-auto flex w-full max-w-[720px] flex-col gap-3 px-4 py-4">
        <section className="rounded-[18px] bg-white p-4 shadow-[0_6px_18px_#4350c412]">
          <h2 className="font-semibold break-words">{profile?.full_name ?? 'Memuat...'}</h2>
          <p className="text-sm break-words text-[#5d6979]">{profile?.email}</p>
          <p className="text-sm text-[#5d6979]">{profile?.phone}</p>
        </section>
        <section className="divide-y divide-[#f0f1f6] overflow-hidden rounded-[18px] bg-white shadow-[0_6px_18px_#4350c412]">
          {profile && profile.type_user !== 'pembeli' && (
            <Link to="/dashboard" className={row}>
              <LayoutDashboard size={18} className="text-[#4e5bd6]" />
              Buka usaha saya di Luma
            </Link>
          )}
          <button type="button" onClick={logout} className={`${row} text-[#d1293d]`}>
            <LogOut size={18} />
            Keluar
          </button>
        </section>
      </main>
    </BuyerPage>
  )
}
