import { Package } from 'lucide-react'
import { useState } from 'react'
import { buyerOrdersOptions } from '../../api/buyerOrder'
import EmptyState from '../../components/global/EmptyState'
import Pagination from '../../components/global/Pagination'
import BuyerOrderCard from '../../components/toko/BuyerOrderCard'
import BuyerPage, { BuyerTitleBar } from '../../components/toko/BuyerPage'
import LoadState from '../../components/toko/LoadState'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { BUYER_HOME_PATH } from '../../lib/publicPaths'

const PAGE_SIZE = 10

/** Every order of this buyer, at all suppliers */
export default function BuyerOrders() {
  const [page, setPage] = useState(1)
  const { data, isLoading, refetch, more } = usePagedQuery((number) => buyerOrdersOptions({ page: number, limit: PAGE_SIZE }), page)
  const orders = data?.data ?? []
  const start = ((data?.meta.page ?? page) - 1) * PAGE_SIZE + 1

  return (
    <BuyerPage header={<BuyerTitleBar title="Pesanan" backTo={BUYER_HOME_PATH} />}>
      <main className="mx-auto flex w-full max-w-[720px] flex-col gap-3 px-4 py-4">
        {!data ? (
          <LoadState isPending={isLoading} isMissing={false} onRetry={refetch} subject="Pesanan" missingHint="" />
        ) : orders.length === 0 ? (
          <EmptyState icon={<Package size={22} />} title="Belum ada pesanan" description="Pesanan ke supplier akan tersimpan di sini." />
        ) : (
          <>
            {orders.map((order) => <BuyerOrderCard key={order.id} order={order} />)}
            <Pagination
              page={data.meta.page}
              totalPages={Math.max(1, data.meta.total_pages)}
              onChange={setPage}
              rangeStart={start}
              rangeEnd={start + orders.length - 1}
              totalItems={data.meta.total}
              itemLabel="pesanan"
              more={more}
            />
          </>
        )}
      </main>
    </BuyerPage>
  )
}
