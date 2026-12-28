import { ArrowLeft, House, Package, ShoppingCart, User } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { BUYER_ACCOUNT_PATH, BUYER_HOME_PATH, BUYER_ORDERS_PATH, CART_PATH } from '../../lib/publicPaths'
import { useCartStore } from '../../store/cartStore'

const NAV = [
  { to: BUYER_HOME_PATH, label: 'Beranda', icon: House },
  { to: CART_PATH, label: 'Keranjang', icon: ShoppingCart },
  { to: BUYER_ORDERS_PATH, label: 'Pesanan', icon: Package },
  { to: BUYER_ACCOUNT_PATH, label: 'Akun', icon: User },
]

/** Page of the online shop: its header, content, and the buyer's menu at the bottom */
export default function BuyerPage({ header, footer, children }: { header: ReactNode; footer?: ReactNode; children: ReactNode }) {
  const cartCount = useCartStore(({ carts }) => Object.values(carts).reduce((sum, { quantities }) => sum + Object.keys(quantities).length, 0))

  return (
    <div className="flex min-h-dvh flex-col bg-[#f4f5fa] text-[#20242d]">
      {header}
      {children}
      <div className="sticky bottom-0 z-10 mt-auto">
        {footer}
        <nav aria-label="Menu pembeli" className="border-t border-[#ebedf3] bg-white">
          <div className="mx-auto flex max-w-[560px]">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === BUYER_HOME_PATH}
                className={({ isActive }) => `flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs ${isActive ? 'font-semibold text-[#4e5bd6]' : 'text-[#5d6979]'}`}
              >
                <span className="relative">
                  <Icon size={20} />
                  {to === CART_PATH && cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-4 rounded-full bg-[#d1293d] px-1 text-center text-[10px] leading-4 font-bold text-white">{cartCount}</span>
                  )}
                </span>
                {label}
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  )
}

/** Plain white title row with a way back, for the pages inside the shop */
export function BuyerTitleBar({ title, backTo }: { title: string; backTo: string }) {
  return (
    <header className="sticky top-0 z-10 border-b border-[#ebedf3] bg-white">
      <div className="mx-auto flex h-14 w-full max-w-[720px] items-center gap-2 px-2 sm:px-4">
        <Link to={backTo} aria-label="Kembali" className="flex size-10 shrink-0 items-center justify-center rounded-xl text-[#4d5057] hover:bg-[#f4f5fa]">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="truncate text-lg font-bold">{title}</h1>
      </div>
    </header>
  )
}
