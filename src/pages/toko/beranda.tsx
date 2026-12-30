import { useQuery } from '@tanstack/react-query'
import { ChevronRight, Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useProfile } from '../../api/auth'
import { buyerOrdersOptions, useBuyerSuppliers } from '../../api/buyerOrder'
import EmptyState from '../../components/global/EmptyState'
import BuyerHeader, { ShopAvatar } from '../../components/toko/BuyerHeader'
import BuyerOrderCard from '../../components/toko/BuyerOrderCard'
import BuyerPage from '../../components/toko/BuyerPage'
import LoadState from '../../components/toko/LoadState'
import { formatDay } from '../../components/toko/orderStatus'
import { BUYER_ORDERS_PATH, shopPath } from '../../lib/publicPaths'

/** The buyer's start page: orders on their way and the suppliers ordered from before */
export default function BuyerHome() {
  const { data: profile } = useProfile()
  const { data: suppliers, isPending, refetch } = useBuyerSuppliers()
  const { data: orders } = useQuery(buyerOrdersOptions({ page: 1, limit: 2 }))

  return (
    <BuyerPage
      header={
        <BuyerHeader>
          <div className="min-w-0">
            <p className="text-xs text-[#e3e5ff]">Selamat datang</p>
            <h1 className="truncate text-xl font-bold">{profile?.data.full_name ?? 'Pembeli'}</h1>
          </div>
          <b className="text-xl tracking-tight">luma</b>
        </BuyerHeader>
      }
    >
      <main className="relative mx-auto -mt-10 flex w-full max-w-[720px] flex-col gap-6 px-4 pb-6">
        {!suppliers ? (
          <div className="rounded-[18px] bg-white">
            <LoadState isPending={isPending} isMissing={false} onRetry={() => void refetch()} subject="Beranda" missingHint="" />
          </div>
        ) : suppliers.length === 0 ? (
          <div className="rounded-[18px] bg-white shadow-[0_6px_18px_#4350c412]">
            <EmptyState icon={<Store size={22} />} title="Belum ada supplier langganan" description="Buka link toko dari supplier Anda. Setelah memesan, supplier-nya muncul di sini." />
          </div>
        ) : (
          <>
            <section className="flex flex-col gap-2.5">
              {orders?.data.map((order) => <BuyerOrderCard key={order.id} order={order} />)}
              <Link to={BUYER_ORDERS_PATH} className="self-end py-1 text-sm font-semibold text-[#4350c4]">Lihat semua pesanan</Link>
            </section>
            <section className="flex flex-col gap-2.5">
              <h2 className="font-semibold">Supplier langganan</h2>
              {suppliers.map(({ shop_id, name, order_count, last_ordered_at }) => (
                <Link key={shop_id} to={shopPath(shop_id)} className="flex items-center gap-3 rounded-[18px] bg-white p-4 shadow-[0_6px_18px_#4350c412]">
                  <ShopAvatar name={name} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{name}</span>
                    <span className="block text-xs text-[#5d6979]">{order_count} pesanan, terakhir {formatDay(last_ordered_at)}</span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-[#7d8796]" />
                </Link>
              ))}
            </section>
          </>
        )}
      </main>
    </BuyerPage>
  )
}
