import { PackageSearch, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { isShopMissing, useShop, type Shop, type ShopProduct } from '../../api/shop'
import EmptyState from '../../components/global/EmptyState'
import FilterChips from '../../components/global/FilterChips'
import { ToolbarSearch } from '../../components/global/ListToolbar'
import BulkProductCard from '../../components/toko/BulkProductCard'
import BulkProductSheet from '../../components/toko/BulkProductSheet'
import BuyerHeader from '../../components/toko/BuyerHeader'
import BuyerPage from '../../components/toko/BuyerPage'
import { filterProducts, summarizeCart } from '../../components/toko/cart'
import LoadState from '../../components/toko/LoadState'
import SellModeTabs from '../../components/toko/SellModeTabs'
import ShopTitle from '../../components/toko/ShopTitle'
import { cartPath, customerMenuPath } from '../../lib/publicPaths'
import { useCartStore } from '../../store/cartStore'
import { formatRupiahWithPrefix } from '../../utils/currency'

/** A supplier's bulk catalogue, opened from the link it shares */
export default function ShopCatalogue() {
  const { shopId = '' } = useParams()
  const { data: shop, isPending, error, refetch } = useShop(shopId)

  if (shop) return <Catalogue key={shop.id} shop={shop} />
  return (
    <BuyerPage header={<BuyerHeader><b className="text-xl tracking-tight">luma</b></BuyerHeader>}>
      <LoadState isPending={isPending} isMissing={isShopMissing(error)} onRetry={() => void refetch()} subject="Toko" missingHint="Periksa lagi link-nya, atau tanyakan ke supplier." />
    </BuyerPage>
  )
}

const NO_QUANTITIES = {}

function Catalogue({ shop }: { shop: Shop }) {
  const { branches, products } = shop
  const quantities = useCartStore(({ carts }) => carts[shop.id]?.quantities ?? NO_QUANTITIES)
  const setQuantity = useCartStore((state) => state.setQuantity)
  const [search, setSearch] = useState('')
  const [branchId, setBranchId] = useState<string | null>(null)
  const [category, setCategory] = useState<string | null>(null)
  const [detail, setDetail] = useState<ShopProduct | null>(null)
  // Kept apart from the product, so the sheet still shows it while sliding away
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  const cart = summarizeCart(shop, quantities)
  const quantityOf = (id: string) => cart.lines.find(({ product }) => product.id === id)?.quantity ?? 0
  const branchName = (id: string) => branches.find((branch) => branch.id === id)?.name ?? '-'
  const categories = [...new Set(products.map((product) => product.category))]
  const shown = filterProducts(products, { search, branchId, category })
  const retail = branches.find((branch) => branch.sells_direct && (branchId === null || branch.id === branchId))

  return (
    <BuyerPage
      header={
        <BuyerHeader>
          <ShopTitle name={shop.name} detail={branches.length > 1 ? `${branches.length} cabang` : branches[0].name} />
          <Link to={cartPath(shop.id)} aria-label={`Keranjang, ${cart.lines.length} produk`} className="relative flex size-11 shrink-0 items-center justify-center rounded-xl hover:bg-white/10">
            <ShoppingCart size={24} />
            {cart.lines.length > 0 && (
              <span className="absolute top-0 right-0 min-w-5 rounded-full bg-[#d1293d] px-1 text-center text-[11px] leading-5 font-bold">{cart.lines.length}</span>
            )}
          </Link>
        </BuyerHeader>
      }
      footer={
        cart.lines.length > 0 && (
          <div className="border-t border-[#ebedf3] bg-white">
            <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
              <p className="min-w-0 text-xs text-[#5d6979]">
                {cart.lines.length} produk
                <b className="block truncate text-base text-[#20242d]">{formatRupiahWithPrefix(cart.total)}</b>
              </p>
              <Link to={cartPath(shop.id)} className="flex h-11 shrink-0 items-center rounded-xl bg-[#4e5bd6] px-5 text-sm font-semibold text-white hover:bg-[#3f4bc0]">
                Lihat Keranjang
              </Link>
            </div>
          </div>
        )
      }
    >
      <main className="relative mx-auto -mt-10 flex w-full max-w-[1120px] flex-1 flex-col gap-4 px-4 pb-6 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="min-w-0 flex-1 rounded-xl shadow-[0_6px_18px_#4350c424]">
            <ToolbarSearch value={search} onChange={setSearch} placeholder={branches.length > 1 ? 'Cari di semua cabang' : 'Cari produk'} />
          </div>
          {retail && <SellModeTabs active="partai" retailPath={customerMenuPath(retail.id)} bulkPath="" />}
        </div>
        {branches.length > 1 && (
          <FilterChips options={branches.map(({ id, name }) => ({ value: id, label: name }))} value={branchId} onChange={setBranchId} allLabel="Semua cabang" />
        )}
        {categories.length > 1 && (
          <FilterChips options={categories.map((name) => ({ value: name, label: name }))} value={category} onChange={setCategory} allLabel="Semua kategori" />
        )}
        {shown.length > 0 ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {shown.map((product) => (
              <BulkProductCard
                key={product.id}
                product={product}
                branchName={branchName(product.company_id)}
                quantity={quantityOf(product.id)}
                onAdd={() => setQuantity(shop, product.id, product.min_order)}
                onOpen={() => {
                  setDetail(product)
                  setIsDetailOpen(true)
                }}
              />
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<PackageSearch size={22} />}
            title={products.length > 0 ? 'Produk tidak ditemukan' : 'Belum ada produk partai'}
            description={products.length > 0 ? 'Coba kata, cabang, atau kategori lain.' : 'Tanyakan produknya ke supplier.'}
          />
        )}
      </main>
      {detail && (
        <BulkProductSheet
          open={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          product={detail}
          branchName={branchName(detail.company_id)}
          quantity={quantityOf(detail.id)}
          onQuantityChange={(quantity) => setQuantity(shop, detail.id, quantity)}
        />
      )}
    </BuyerPage>
  )
}
