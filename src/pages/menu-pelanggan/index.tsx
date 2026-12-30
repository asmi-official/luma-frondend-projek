import { ScanLine, SearchX, UtensilsCrossed } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { isMenuMissing, useCustomerMenu, type CustomerMenu as Menu, type MenuProduct } from '../../api/customerMenu'
import logo from '../../assets/logo.svg'
import EmptyState from '../../components/global/EmptyState'
import FilterChips from '../../components/global/FilterChips'
import { ToolbarSearch } from '../../components/global/ListToolbar'
import MenuHeader from '../../components/menu-pelanggan/MenuHeader'
import MenuOrderPanel from '../../components/menu-pelanggan/MenuOrderPanel'
import MenuProductCard from '../../components/menu-pelanggan/MenuProductCard'
import ProductDetailSheet from '../../components/menu-pelanggan/ProductDetailSheet'
import { groupMenu, PROMO_FILTER } from '../../components/menu-pelanggan/menuGroups'
import { useMenuOrder } from '../../components/menu-pelanggan/useMenuOrder'
import SellModeTabs from '../../components/toko/SellModeTabs'
import { customerMenuPath, shopPath } from '../../lib/publicPaths'

/** A branch's menu for its customers, opened by scanning the branch's QR code */
export default function CustomerMenu() {
  const { branchId = '' } = useParams()
  const { data: menu, isPending, error, refetch } = useCustomerMenu(branchId)

  // One QR code for everything: a branch without retail goes straight to its shop
  if (menu?.shop_id && !menu.sells_direct) return <Navigate to={shopPath(menu.shop_id)} replace />
  if (menu) return <MenuList key={branchId} branchId={branchId} menu={menu} />

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f7f8fc]">
      {isPending ? (
        <p className="text-sm text-[#6a7789]">Memuat menu...</p>
      ) : isMenuMissing(error) ? (
        <EmptyState icon={<SearchX size={22} />} title="Menu tidak ditemukan" description="Coba scan ulang QR code-nya, atau tanyakan ke kasir." />
      ) : (
        <EmptyState
          icon={<UtensilsCrossed size={22} />}
          title="Menu gagal dimuat"
          description="Periksa koneksi internet, lalu coba lagi."
          action={
            <button type="button" onClick={() => void refetch()} className="h-10 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white">
              Coba Lagi
            </button>
          }
        />
      )}
    </main>
  )
}

function MenuList({ branchId, menu }: { branchId: string; menu: Menu }) {
  const { branch, products, shop_id } = menu
  const order = useMenuOrder(branchId, menu)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const [detail, setDetail] = useState<MenuProduct | null>(null)
  // Kept apart from the product, so the sheet still shows it while sliding away
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const categories = [...new Set(products.map((product) => product.category))]
  const filters = [
    ...(products.some(({ promo }) => promo) ? [{ value: PROMO_FILTER, label: 'Promo' }] : []),
    ...(categories.length > 1 ? categories.map((name) => ({ value: name, label: name })) : []),
  ]
  const groups = groupMenu(products, search, category)

  const openDetail = (product: MenuProduct) => {
    setDetail(product)
    setIsDetailOpen(true)
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#f7f8fc]">
      <MenuHeader branch={branch} />

      {products.length > 0 && (
        <div className="relative mx-auto -mt-10 flex w-full max-w-[1120px] flex-col gap-3 px-4 pb-2 sm:px-6 md:flex-row md:items-center">
          <div className="min-w-0 flex-1 rounded-xl shadow-[0_6px_18px_#4350c424]">
            <ToolbarSearch value={search} onChange={setSearch} placeholder="Cari menu..." />
          </div>
          {shop_id && <SellModeTabs active="eceran" retailPath={customerMenuPath(branchId)} bulkPath={shopPath(shop_id)} />}
        </div>
      )}
      {filters.length > 0 && (
        <div className="sticky top-0 z-10 bg-[#f7f8fc]">
          <div className="mx-auto w-full max-w-[1120px] px-4 py-2 sm:px-6">
            <FilterChips options={filters} value={category} onChange={setCategory} />
          </div>
        </div>
      )}

      {shop_id && (
        <p className="mx-auto flex w-full max-w-[1120px] items-center gap-2 px-4 pt-1 text-[13px] text-[#4d5057] sm:px-6">
          <ScanLine size={16} className="shrink-0 text-[#4350c4]" />
          Bayar dan ambil di sini, tanpa akun.
        </p>
      )}

      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-6 px-4 pt-3 pb-5 sm:px-6">
        {groups.map((group) => (
          <section key={group.category} className="flex flex-col gap-3">
            <h2 className="text-base font-semibold text-[#20242d]">{group.category}</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {group.products.map((product) => (
                <MenuProductCard
                  key={product.id}
                  product={product}
                  quantity={product.is_available ? order.quantityOf(product.id) : 0}
                  onQuantityChange={(quantity) => order.setQuantity(product.id, quantity)}
                  onOpenDetail={() => openDetail(product)}
                />
              ))}
            </ul>
          </section>
        ))}
        {groups.length === 0 && (
          <EmptyState
            icon={<UtensilsCrossed size={22} />}
            title={products.length > 0 ? 'Menu tidak ditemukan' : 'Menu belum diisi'}
            description={products.length > 0 ? 'Coba kata lain atau pilih kategori lain.' : 'Silakan tanyakan menunya ke kasir.'}
          />
        )}
      </main>

      <footer className="flex flex-col items-center gap-3 px-4 pt-2 pb-8 text-center text-xs text-[#6a7789]">
        <p>
          {menu.payment_methods.length > 0 ? 'Pesan dan bayar dari HP, atau langsung di kasir.' : 'Pesan dan bayar di kasir.'}
          {branch.tax_rate > 0 && ` Harga belum termasuk pajak ${branch.tax_rate.toLocaleString('id-ID')}%.`}
        </p>
        <img src={logo} alt="Luma" className="h-5" />
      </footer>

      <MenuOrderPanel branchId={branchId} order={order} methods={menu.payment_methods} />
      {detail && (
        <ProductDetailSheet
          open={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          product={detail}
          quantity={detail.is_available ? order.quantityOf(detail.id) : 0}
          onQuantityChange={(quantity) => order.setQuantity(detail.id, quantity)}
        />
      )}
    </div>
  )
}
