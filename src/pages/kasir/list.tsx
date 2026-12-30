import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useBranchSelling } from '../../api/businessType'
import type { Cabang } from '../../api/cabang'
import { useInfiniteProducts } from '../../api/product'
import { useProductCategoryOptions } from '../../api/productCategory'
import { useActivePromos } from '../../api/promo'
import { transactionsOptions } from '../../api/transaction'
import BranchPage from '../../components/global/BranchPage'
import FilterChips from '../../components/global/FilterChips'
import { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import { KasirCart } from '../../components/kasir/KasirCart'
import { KasirMobileCart } from '../../components/kasir/KasirMobileCart'
import { KasirPaymentSuccessModal } from '../../components/kasir/KasirPaymentSuccessModal'
import { KasirProductGrid } from '../../components/kasir/KasirProductGrid'
import KasirSupplyOnlyNotice from '../../components/kasir/KasirSupplyOnlyNotice'
import { KasirQrisModal } from '../../components/kasir/KasirQrisModal'
import { KasirClosedBanner, KasirShiftActions } from '../../components/kasir/KasirShiftStatus'
import { KasirStatusBar } from '../../components/kasir/KasirStatusBar'
import { useKasirCart } from '../../components/kasir/useKasirCart'
import { useKasirCheckout } from '../../components/kasir/useKasirCheckout'
import { useKasirShift } from '../../components/kasir/useKasirShift'
import CloseShiftDialog from '../../components/tutup-kasir/CloseShiftDialog'
import OpenShiftDialog from '../../components/tutup-kasir/OpenShiftDialog'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { toIsoDate } from '../../utils/period'
import { getProductPromos } from './types'

const PAGE_SIZE = 24

export default function Kasir() {
  return (
    <BranchPage pageTitle="Kasir">
      {(branch) => <KasirContent branch={branch} />}
    </BranchPage>
  )
}

function KasirContent({ branch }: { branch: Cabang }) {
  const isSupplyOnly = useBranchSelling(branch.business_type_id)?.direct === false
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const debouncedSearch = useDebouncedValue(search.trim())
  const { data: activePromos } = useActivePromos(branch.id)
  const promos = useMemo(() => getProductPromos(activePromos?.data ?? []), [activePromos])
  const cart = useKasirCart(promos, Number(branch.tax_rate))
  const shift = useKasirShift(branch.id)
  const checkout = useKasirCheckout(cart, branch.id, shift.current?.id)
  const today = toIsoDate(new Date())
  const { data: todaySales } = useQuery(
    transactionsOptions({
      start_date: today,
      end_date: today,
      filter: [{ key: 'company_id', operator: 'equal', value: branch.id }],
      // Only the summary is used
      limit: 1,
    }),
  )

  const categoryOptions = useProductCategoryOptions(branch.id)
  const productsQuery = useInfiniteProducts({
    search: debouncedSearch || undefined,
    filter: [
      { key: 'company_id', operator: 'equal', value: branch.id },
      // Only products that can be sold
      { key: 'active', operator: 'equal', value: true },
      { key: 'sell_price', operator: 'gt', value: 0 },
      ...(categoryId ? [{ key: 'category_id' as const, operator: 'equal' as const, value: categoryId }] : []),
    ],
    sort: 'name',
    order: 'asc',
    limit: PAGE_SIZE,
  })

  const products = productsQuery.data?.pages.flatMap((page) => page.data) ?? []

  const cartPanel = <KasirCart branch={branch} cart={cart} checkout={checkout} shift={shift} />

  return (
    <>
      <div className="flex h-full w-full">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto">
            {/* Extra bottom space below xl so the cart bar never covers the last products */}
            <div className="flex w-full flex-col gap-4 px-4 pt-4 pb-24 sm:px-7 sm:pt-6 xl:pb-6">
              <PageHeader title="Kasir" description="Katalog produk untuk transaksi hari ini">
                {/* A shift that was open when the branch became a supplier can still be closed */}
                {(!isSupplyOnly || shift.current) && <KasirShiftActions shift={shift} />}
              </PageHeader>
              {!isSupplyOnly && <KasirClosedBanner shift={shift} />}

              {isSupplyOnly ? (
                <KasirSupplyOnlyNotice />
              ) : (
                <>
                  <div className="flex w-full flex-col gap-3">
                    <ToolbarSearch value={search} onChange={setSearch} placeholder="Cari Produk..." />
                    <FilterChips options={categoryOptions} value={categoryId} onChange={setCategoryId} />
                  </div>

                  <KasirProductGrid
                    products={products}
                    promos={promos}
                    isLoading={productsQuery.isLoading}
                    isError={productsQuery.isError}
                    hasNextPage={Boolean(productsQuery.hasNextPage)}
                    isFetchingNextPage={productsQuery.isFetchingNextPage}
                    onLoadMore={productsQuery.fetchNextPage}
                    quantityOf={cart.quantityOf}
                    onAdd={cart.add}
                  />
                </>
              )}
            </div>
          </div>

          {/* Below xl the cart bar takes this place */}
          <div className="hidden xl:block">
            <KasirStatusBar todayTotal={todaySales?.total_sales ?? 0} todayCount={todaySales?.count_paid ?? 0} />
          </div>
        </div>

        {/* From xl the order panel sits beside the catalog. Below that (incl. 1024px tablets, where the sidebar
            is still open) it would squeeze the catalog to ~400px, so the cart opens from the bottom bar instead */}
        <aside className="hidden w-[340px] shrink-0 border-l border-[#f0f1f5] xl:flex 2xl:w-[360px]">{cartPanel}</aside>
      </div>

      <KasirMobileCart cart={cart}>{cartPanel}</KasirMobileCart>

      {shift.isOpening && <OpenShiftDialog branch={branch} onClose={shift.closeDialogs} />}
      {shift.closing && <CloseShiftDialog shift={shift.closing} onClose={shift.closeDialogs} />}
      {checkout.pendingQris && (
        <KasirQrisModal
          key={checkout.pendingQris.transaction.id}
          {...checkout.pendingQris}
          onBack={checkout.closeQris}
          onPaid={checkout.finishSale}
        />
      )}
      {checkout.receipt && <KasirPaymentSuccessModal receipt={checkout.receipt} onClose={checkout.closeReceipt} />}
    </>
  )
}
