import { useQuery } from '@tanstack/react-query'
import { ShoppingCart } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useProfile } from '../../api/auth'
import { buyerOrdersOptions, useCreateBuyerOrder, type BuyerDetails } from '../../api/buyerOrder'
import { isShopMissing, useCartPromos, useShop, type Shop } from '../../api/shop'
import EmptyState from '../../components/global/EmptyState'
import FilterChips from '../../components/global/FilterChips'
import BuyerDetailsForm from '../../components/toko/BuyerDetailsForm'
import BuyerPage, { BuyerTitleBar } from '../../components/toko/BuyerPage'
import { summarizeCart, toOrderItem } from '../../components/toko/cart'
import CartBranchCard from '../../components/toko/CartBranchCard'
import LoadState from '../../components/toko/LoadState'
import { getAccessToken } from '../../lib/authToken'
import { BUYER_HOME_PATH, BUYER_ORDERS_PATH, BUYER_REGISTER_PATH, buyerOrderPath, cartPath, shopPath } from '../../lib/publicPaths'
import { useCartStore } from '../../store/cartStore'
import { formatRupiahWithPrefix } from '../../utils/currency'

const FORM_ID = 'buyer-details'

/** The buyer's cart at one supplier; with carts at several suppliers, each is ordered on its own */
export default function Cart() {
  const [searchParams, setSearchParams] = useSearchParams()
  const carts = useCartStore((state) => state.carts)
  const asked = searchParams.get('toko')
  const shopIds = Object.keys(carts)
  const shopId = asked && carts[asked] ? asked : (shopIds[0] ?? null)
  const { data: shop, isPending, error, refetch } = useShop(shopId)
  const backTo = asked ? shopPath(asked) : BUYER_HOME_PATH

  if (shopId && shop && summarizeCart(shop, carts[shopId].amounts).lines.length > 0) {
    return (
      <CartContent
        key={shop.id}
        shop={shop}
        picker={
          shopIds.length > 1 && (
            <SupplierPicker carts={shopIds.map((id) => ({ value: id, label: carts[id].name }))} value={shopId} onChange={(id) => setSearchParams({ toko: id }, { replace: true })} />
          )
        }
      />
    )
  }

  return (
    <BuyerPage header={<BuyerTitleBar title="Keranjang" backTo={backTo} />}>
      {shopId && !shop ? (
        <LoadState isPending={isPending} isMissing={isShopMissing(error)} onRetry={() => void refetch()} subject="Toko" missingHint="Supplier ini sedang tidak menerima pesanan partai." />
      ) : (
        <EmptyState
          icon={<ShoppingCart size={22} />}
          title="Keranjang masih kosong"
          description="Pilih produk dari toko supplier dulu."
          action={<Link to={backTo} className="text-sm font-semibold text-[#4e5bd6]">{asked ? 'Kembali ke toko' : 'Lihat supplier langganan'}</Link>}
        />
      )}
    </BuyerPage>
  )
}

type PickerProps = { carts: { value: string; label: string }[]; value: string; onChange: (id: string) => void }

function SupplierPicker({ carts: [first, ...others], value, onChange }: PickerProps) {
  return <FilterChips options={others} value={value === first.value ? null : value} onChange={(id) => onChange(id ?? first.value)} allLabel={first.label} />
}

function CartContent({ shop, picker }: { shop: Shop; picker: ReactNode }) {
  const navigate = useNavigate()
  const isLoggedIn = Boolean(getAccessToken())
  const { amounts } = useCartStore(({ carts }) => carts[shop.id])
  const setAmount = useCartStore((state) => state.setAmount)
  const clear = useCartStore((state) => state.clear)
  const create = useCreateBuyerOrder()
  const { lines, groups, total: normalTotal } = summarizeCart(shop, amounts)
  const hasPromo = lines.some(({ product }) => product.promo)
  const { data: promos = [], isFetching } = useCartPromos(shop.id, lines.map(toOrderItem), hasPromo)
  const isCounting = hasPromo && isFetching
  const discount = promos.reduce((sum, promo) => sum + promo.discount, 0)
  // In cents, like the API
  const total = Math.round((normalTotal - discount) * 100) / 100

  const send = async (details: BuyerDetails) => {
    const orders = await create.mutateAsync({
      ...details,
      shop_id: shop.id,
      items: lines.map(toOrderItem),
      total,
    })
    clear(shop.id)
    navigate(orders.length === 1 ? buyerOrderPath(orders[0].id) : BUYER_ORDERS_PATH, { replace: true })
  }

  const button = 'flex h-12 w-full items-center justify-center rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white hover:bg-[#3f4bc0] disabled:opacity-60'
  return (
    <BuyerPage
      header={<BuyerTitleBar title="Keranjang" backTo={shopPath(shop.id)} />}
      footer={
        <div className="border-t border-[#ebedf3] bg-white">
          <div className="mx-auto flex max-w-[720px] flex-col gap-2 px-4 py-3">
            <p className="flex items-baseline justify-between gap-3 text-sm">
              <span>{groups.length > 1 ? `${groups.length} pesanan, ${groups.length} cabang` : `${lines.length} produk`}</span>
              <b className="text-lg text-[#4350c4]">{formatRupiahWithPrefix(total)}</b>
            </p>
            {discount > 0 && <p className="-mt-1 text-right text-xs font-semibold text-[#149042]">Hemat {formatRupiahWithPrefix(discount)}</p>}
            {isLoggedIn ? (
              <button type="submit" form={FORM_ID} disabled={create.isPending || isCounting} className={button}>
                {create.isPending ? 'Mengirim...' : isCounting ? 'Menghitung promo...' : 'Kirim Pesanan'}
              </button>
            ) : (
              <Link to={`${BUYER_REGISTER_PATH}?next=${encodeURIComponent(cartPath(shop.id))}`} className={button}>
                Lanjut Pesan
              </Link>
            )}
            <p className="text-center text-xs text-[#5d6979]">
              {isLoggedIn ? 'Belum bayar sekarang. Supplier mengonfirmasi pesanannya dulu.' : 'Perlu akun, supaya pesanan dan pengirimannya bisa Anda pantau.'}
            </p>
          </div>
        </div>
      }
    >
      <main className="mx-auto flex w-full max-w-[720px] flex-col gap-3 px-4 py-4">
        {picker}
        {groups.map((group) => (
          <CartBranchCard key={group.branch.id} group={group} promo={promos.find(({ company_id }) => company_id === group.branch.id)} onAmountChange={(productId, amount) => setAmount(shop, productId, amount)} />
        ))}
        {isLoggedIn && <SavedDetailsForm onSubmit={send} />}
      </main>
    </BuyerPage>
  )
}

/** Starts with what the buyer filled in last time, so it is not typed again for every order */
function SavedDetailsForm({ onSubmit }: { onSubmit: (details: BuyerDetails) => Promise<void> }) {
  const { data: profile, isPending: isProfilePending } = useProfile()
  const { data: orders, isPending: isOrdersPending } = useQuery(buyerOrdersOptions({ page: 1, limit: 1 }))
  if (isProfilePending || isOrdersPending) return <p className="py-6 text-center text-sm text-[#5d6979]">Memuat data pemesan...</p>

  const last = orders?.data[0]
  const defaults = last
    ? { buyer_name: last.buyer_name, contact_name: last.contact_name, contact_phone: last.contact_phone, address: last.address ?? undefined }
    : { contact_name: profile?.data.full_name ?? '', contact_phone: profile?.data.phone ?? '' }
  return <BuyerDetailsForm id={FORM_ID} defaults={defaults} onSubmit={onSubmit} />
}
