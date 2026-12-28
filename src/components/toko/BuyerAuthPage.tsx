import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { shopPageAfterLogin } from '../../lib/loginReturn'
import { useCartStore } from '../../store/cartStore'
import { ShoppingCart } from 'lucide-react'

/** Sign up and sign in of the online shop: a blue title with the form on a card over it */
export default function BuyerAuthPage({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  const [searchParams] = useSearchParams()
  const count = useCartStore(({ carts }) => Object.values(carts).reduce((sum, { quantities }) => sum + Object.keys(quantities).length, 0))

  return (
    <main className="min-h-dvh bg-[#f4f5fa] pb-8 text-[#20242d]">
      <div className="relative overflow-hidden bg-linear-135 from-[#5b68e6] to-[#4350c4] text-white">
        <span className="absolute -top-20 -right-14 size-48 rounded-full bg-white/8" />
        <div className="relative mx-auto max-w-[480px] px-4 pt-5 pb-20">
          <div className="flex items-center justify-between">
            <b className="text-[22px] tracking-tight">luma</b>
            <Link to={shopPageAfterLogin(`?${searchParams}`)} className="py-2 text-[13px]">Kembali ke toko</Link>
          </div>
          <h1 className="mt-4 text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-[#e3e5ff]">{description}</p>
        </div>
      </div>
      <div className="relative mx-auto -mt-12 max-w-[480px] px-4">
        <div className="flex flex-col gap-4 rounded-[18px] bg-white p-4 shadow-[0_6px_18px_#4350c41a] sm:p-6">
          {count > 0 && (
            <p className="flex items-center gap-2.5 rounded-xl bg-[#eef0fd] px-3 py-2.5 text-[13px]">
              <ShoppingCart size={18} className="shrink-0 text-[#4350c4]" />
              {count} produk di keranjang Anda tetap tersimpan.
            </p>
          )}
          {children}
        </div>
      </div>
    </main>
  )
}
