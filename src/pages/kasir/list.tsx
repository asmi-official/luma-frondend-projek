import { useState } from 'react'
import { useInfiniteProducts } from '../../api/product'
import { useProductCategoryOptions } from '../../api/productCategory'
import { useSales } from '../../api/sale'
import DashboardLayout from '../../components/global/DashboardLayout'
import FilterChips from '../../components/global/FilterChips'
import { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import { KasirCardModal } from '../../components/kasir/KasirCardModal'
import { KasirCart } from '../../components/kasir/KasirCart'
import { KasirMobileCart } from '../../components/kasir/KasirMobileCart'
import { KasirPaymentSuccessModal } from '../../components/kasir/KasirPaymentSuccessModal'
import { KasirProductGrid } from '../../components/kasir/KasirProductGrid'
import { KasirQrisModal } from '../../components/kasir/KasirQrisModal'
import { KasirStatusBar } from '../../components/kasir/KasirStatusBar'
import { useKasirCart } from '../../components/kasir/useKasirCart'
import { useKasirCheckout } from '../../components/kasir/useKasirCheckout'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { lastDaysRange } from '../../utils/period'

const PAGE_SIZE = 24

export default function Kasir() {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const debouncedSearch = useDebouncedValue(search.trim())
  const cart = useKasirCart()

  const checkout = useKasirCheckout(cart)
  // Only the totals are shown, so one row is enough
  const { data: todaySales } = useSales({ ...lastDaysRange(1), limit: 1 })

  const categoryOptions = useProductCategoryOptions()
  const productsQuery = useInfiniteProducts({
    search: debouncedSearch || undefined,
    filter: [
      // Only products that can be sold
      { key: 'active', operator: 'equal', value: true },
      ...(categoryId ? [{ key: 'category_id' as const, operator: 'equal' as const, value: categoryId }] : []),
    ],
    sort: 'name',
    order: 'asc',
    limit: PAGE_SIZE,
  })

  const products = productsQuery.data?.pages.flatMap((page) => page.data) ?? []

  const cartPanel = (
    <KasirCart
      cart={cart}
      paymentMethod={checkout.paymentMethod}
      onPaymentMethodChange={checkout.setPaymentMethod}
      onPay={checkout.pay}
      isPaying={checkout.isPaying}
      error={checkout.error}
    />
  )

  return (
    <DashboardLayout pageTitle="Kasir">
      <div className="flex h-full w-full">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto">
            {/* Extra bottom space below xl so the cart bar never covers the last products */}
            <div className="flex w-full flex-col gap-4 px-4 pt-4 pb-24 sm:px-7 sm:pt-6 xl:pb-6">
              <PageHeader title="Kasir" description="Katalog produk untuk transaksi hari ini" />

              <div className="flex w-full flex-col gap-3">
                <ToolbarSearch value={search} onChange={setSearch} placeholder="Cari Produk..." />
                <FilterChips options={categoryOptions} value={categoryId} onChange={setCategoryId} />
              </div>

              <KasirProductGrid
                products={products}
                isLoading={productsQuery.isLoading}
                isError={productsQuery.isError}
                hasNextPage={Boolean(productsQuery.hasNextPage)}
                isFetchingNextPage={productsQuery.isFetchingNextPage}
                onLoadMore={productsQuery.fetchNextPage}
                quantityOf={cart.quantityOf}
                onAdd={cart.add}
              />
            </div>
          </div>

          {/* Below xl the cart bar takes this place */}
          <div className="hidden xl:block">
            <KasirStatusBar todayTotal={todaySales?.total_sales ?? 0} todayCount={todaySales?.meta.total ?? 0} />
          </div>
        </div>

        {/* From xl the order panel sits beside the catalog. Below that (incl. 1024px tablets, where the sidebar
            is still open) it would squeeze the catalog to ~400px, so the cart opens from the bottom bar instead */}
        <aside className="hidden w-[340px] shrink-0 border-l border-[#f0f1f5] xl:flex 2xl:w-[360px]">{cartPanel}</aside>
      </div>

      <KasirMobileCart cart={cart}>{cartPanel}</KasirMobileCart>

      {checkout.openStep === 'qris' && (
        <KasirQrisModal total={cart.total} onBack={checkout.closeStep} onConfirm={checkout.confirmStep} isProcessing={checkout.isPaying} />
      )}
      {checkout.openStep === 'card' && (
        <KasirCardModal total={cart.total} onBack={checkout.closeStep} onConfirm={checkout.confirmStep} isProcessing={checkout.isPaying} />
      )}
      {checkout.receipt && <KasirPaymentSuccessModal receipt={checkout.receipt} onClose={checkout.closeReceipt} />}
    </DashboardLayout>
  )
}
