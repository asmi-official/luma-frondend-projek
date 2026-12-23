import { useMemo, useState } from 'react'
import { useProfile } from '../../api/auth'
import type { Cabang } from '../../api/cabang'
import { useInfiniteProducts } from '../../api/product'
import { useProductCategoryOptions } from '../../api/productCategory'
import { useActivePromos } from '../../api/promo'
import BranchPage from '../../components/global/BranchPage'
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
import { useTransactionStore } from '../../store/transactionStore'
import { getProductPromos, getUnitPrice } from './types'

const PAGE_SIZE = 24

export default function Kasir() {
  return (
    <BranchPage pageTitle="Kasir">
      {(branch) => <KasirContent branch={branch} />}
    </BranchPage>
  )
}

function KasirContent({ branch }: { branch: Cabang }) {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const debouncedSearch = useDebouncedValue(search.trim())
  const { data: activePromos } = useActivePromos(branch.id)
  const promos = useMemo(() => getProductPromos(activePromos?.data ?? []), [activePromos])
  const cart = useKasirCart(promos)

  // Payments go into the shared sales history (Riwayat Transaksi); today's figures are read back from it
  const { data: profile } = useProfile()
  const transactions = useTransactionStore((state) => state.transactions)
  const addTransaction = useTransactionStore((state) => state.addTransaction)
  const checkout = useKasirCheckout(cart, (receipt) =>
    addTransaction({
      id: receipt.transactionNo,
      paidAt: receipt.paidAt.toISOString(),
      branchId: branch.id,
      branch: branch.company_name,
      cashier: profile?.data.full_name || 'Kasir',
      method: receipt.method,
      lines: receipt.items.map((item) => ({ name: item.product.name, quantity: item.quantity, unitPrice: getUnitPrice(item) })),
      subtotal: receipt.subtotal,
      tax: receipt.tax,
      total: receipt.total,
      status: 'paid',
    }),
  )
  const todaySummary = useMemo(() => {
    const today = new Date().toDateString()
    const paidToday = transactions.filter(
      (item) => item.branchId === branch.id && item.status === 'paid' && new Date(item.paidAt).toDateString() === today,
    )
    return { total: paidToday.reduce((sum, item) => sum + item.total, 0), count: paidToday.length }
  }, [transactions, branch.id])

  const categoryOptions = useProductCategoryOptions(branch.id)
  const productsQuery = useInfiniteProducts({
    search: debouncedSearch || undefined,
    filter: [
      { key: 'company_id', operator: 'equal', value: branch.id },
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
    <>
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
                promos={promos}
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
            <KasirStatusBar todayTotal={todaySummary.total} todayCount={todaySummary.count} />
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
    </>
  )
}
