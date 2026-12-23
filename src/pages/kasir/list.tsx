import { useState } from 'react'
import { useInfiniteProducts } from '../../api/product'
import { useProductCategoryOptions } from '../../api/productCategory'
import DashboardLayout from '../../components/global/DashboardLayout'
import FilterChips from '../../components/global/FilterChips'
import { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import { KasirCart } from '../../components/kasir/KasirCart'
import { KasirMobileCart } from '../../components/kasir/KasirMobileCart'
import { KasirPaymentSuccessModal } from '../../components/kasir/KasirPaymentSuccessModal'
import { KasirProductGrid } from '../../components/kasir/KasirProductGrid'
import { KasirQrisModal } from '../../components/kasir/KasirQrisModal'
import { KasirStatusBar } from '../../components/kasir/KasirStatusBar'
import { useKasirCart } from '../../components/kasir/useKasirCart'
import { useKasirCheckout } from '../../components/kasir/useKasirCheckout'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import {
  DUMMY_CATEGORIES,
  DUMMY_TODAY_SUMMARY,
  USE_KASIR_DUMMY_DATA,
  filterDummyProducts,
} from './dummy'

const PAGE_SIZE = 24

export default function Kasir() {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const debouncedSearch = useDebouncedValue(search.trim())
  const cart = useKasirCart()

  // No transaction API yet, so today's figures start from the dummy data (or zero) and grow with payments made here
  const [todaySummary, setTodaySummary] = useState(USE_KASIR_DUMMY_DATA ? DUMMY_TODAY_SUMMARY : { total: 0, count: 0 })
  const checkout = useKasirCheckout(cart, (receipt) =>
    setTodaySummary((current) => ({ total: current.total + receipt.total, count: current.count + 1 })),
  )

  const apiCategoryOptions = useProductCategoryOptions()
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

  // Temporary preview data (see ./dummy.ts); the real API values are used once it is switched off
  const categoryOptions = USE_KASIR_DUMMY_DATA ? DUMMY_CATEGORIES : apiCategoryOptions
  const products = USE_KASIR_DUMMY_DATA
    ? filterDummyProducts(debouncedSearch, categoryId)
    : (productsQuery.data?.pages.flatMap((page) => page.data) ?? [])

  const cartPanel = (
    <KasirCart
      cart={cart}
      paymentMethod={checkout.paymentMethod}
      onPaymentMethodChange={checkout.setPaymentMethod}
      onPay={checkout.pay}
      // Real products cannot be sold until a transaction API saves the sale and lowers the stock
      payDisabledReason={USE_KASIR_DUMMY_DATA ? undefined : 'Pembayaran aktif setelah API transaksi tersedia'}
    />
  )

  return (
    <DashboardLayout pageTitle="Kasir">
      <div className="flex h-full w-full">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto">
            {/* Extra bottom space on phones so the cart bar never covers the last products */}
            <div className="flex w-full flex-col gap-4 px-4 pt-4 pb-24 sm:px-7 sm:pt-6 lg:pb-6">
              <PageHeader title="Kasir" description="Katalog produk untuk transaksi hari ini" />

              <div className="flex w-full flex-col gap-3">
                <ToolbarSearch value={search} onChange={setSearch} placeholder="Cari Produk..." />
                <FilterChips options={categoryOptions} value={categoryId} onChange={setCategoryId} />
              </div>

              <KasirProductGrid
                products={products}
                isLoading={!USE_KASIR_DUMMY_DATA && productsQuery.isLoading}
                isError={!USE_KASIR_DUMMY_DATA && productsQuery.isError}
                hasNextPage={!USE_KASIR_DUMMY_DATA && Boolean(productsQuery.hasNextPage)}
                isFetchingNextPage={productsQuery.isFetchingNextPage}
                onLoadMore={productsQuery.fetchNextPage}
                quantityOf={cart.quantityOf}
                onAdd={cart.add}
              />
            </div>
          </div>

          {/* Phones show the cart bar here instead */}
          <div className="hidden lg:block">
            <KasirStatusBar todayTotal={todaySummary.total} todayCount={todaySummary.count} />
          </div>
        </div>

        {/* Wide screens: the order panel beside the catalog */}
        <aside className="hidden w-[360px] shrink-0 border-l border-[#f0f1f5] lg:flex">{cartPanel}</aside>
      </div>

      <KasirMobileCart cart={cart}>{cartPanel}</KasirMobileCart>

      {checkout.isQrisOpen && (
        <KasirQrisModal total={cart.total} onBack={checkout.closeQris} onConfirm={checkout.confirmQris} />
      )}
      {checkout.receipt && <KasirPaymentSuccessModal receipt={checkout.receipt} onClose={checkout.closeReceipt} />}
    </DashboardLayout>
  )
}
