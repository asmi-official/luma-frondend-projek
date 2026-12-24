import { useState, type FormEvent } from 'react'
import { useCopyProducts, type CopyProductsResult, type Product } from '../../api/product'
import { useActiveBranch } from '../../hooks/useActiveBranch'
import { getApiErrorMessage } from '../../lib/apiError'
import type { PromoProduct } from '../../pages/data-master/event-promo/types'
import PromoProductPickerDrawer from '../data-master/event-promo/PromoProductPickerDrawer'
import { toPromoProduct } from '../data-master/event-promo/toPromoProduct'
import FieldLabel from '../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import RadioCards from '../global/RadioCards'
import BranchChecklist from './BranchChecklist'

/** One product from its row menu, or null to choose in the drawer */
export type CopyProductsTarget = { product: Product | null }

type CopyProductsDrawerProps = {
  /** Source branch */
  branchId: string
  target: CopyProductsTarget
  onClose: () => void
  onCopied: (summary: string) => void
}

const SCOPE_OPTIONS = [
  { value: 'all' as const, title: 'Semua produk', description: 'Seluruh menu cabang ini' },
  { value: 'picked' as const, title: 'Pilih produk', description: 'Hanya yang kamu pilih' },
]

const STOCK_OPTIONS = [
  { value: 'zero' as const, title: 'Mulai dari 0', description: 'Isi stoknya nanti di cabang tujuan' },
  { value: 'same' as const, title: 'Sama seperti di sini', description: 'Angka stok ikut disalin' },
]

/** e.g. "12 produk masuk ke Cabang B. 3 dilewati karena namanya sudah ada." */
const summarize = (results: CopyProductsResult[]): string => {
  const total = (key: 'copied' | 'skipped') => results.reduce((sum, result) => sum + result[key], 0)
  const place = results.length === 1 ? results[0].company_name : `${results.length} cabang`
  const skipped = total('skipped')
  return `${total('copied')} produk masuk ke ${place}.${skipped > 0 ? ` ${skipped} dilewati karena namanya sudah ada.` : ''}`
}

/** Copies products of one branch to other branches, with their photo, category and prices */
export default function CopyProductsDrawer({ branchId, target, onClose, onCopied }: CopyProductsDrawerProps) {
  const { branches } = useActiveBranch()
  const otherBranches = branches.filter((branch) => branch.id !== branchId)

  const [scope, setScope] = useState<'all' | 'picked'>(target.product ? 'picked' : 'all')
  const [products, setProducts] = useState<PromoProduct[]>(target.product ? [toPromoProduct(target.product)] : [])
  const [companyIds, setCompanyIds] = useState<string[]>(otherBranches.length === 1 ? [otherBranches[0].id] : [])
  const [stock, setStock] = useState<'zero' | 'same'>('zero')
  const [isPicking, setIsPicking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const copyProducts = useCopyProducts()

  const handleBranches = (ids: string[]) => {
    setCompanyIds(ids)
    setError(null)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (scope === 'picked' && products.length === 0) return setError('Pilih minimal 1 produk')
    if (companyIds.length === 0) return setError('Pilih minimal 1 cabang tujuan')

    setError(null)
    copyProducts.mutate(
      {
        from_company_id: branchId,
        company_ids: companyIds,
        product_ids: scope === 'picked' ? products.map((product) => product.id) : undefined,
        copy_stock: stock === 'same',
      },
      { onSuccess: (results) => onCopied(summarize(results)), onError: (failure) => setError(getApiErrorMessage(failure)) },
    )
  }

  return (
    <>
      <FormDrawer
        open
        onClose={onClose}
        title="Salin Produk ke Cabang Lain"
        width={520}
        onSubmit={handleSubmit}
        submitLabel={copyProducts.isPending ? 'Menyalin...' : 'Salin Produk'}
        isSaving={copyProducts.isPending}
      >
        <FormErrorMessage message={error} />

        <div className="flex w-full flex-col gap-2">
          <FieldLabel>Produk yang disalin</FieldLabel>
          <RadioCards options={SCOPE_OPTIONS} value={scope} onChange={setScope} />
          {scope === 'picked' && <PickedProducts products={products} onPick={() => setIsPicking(true)} />}
        </div>

        <div className="flex w-full flex-col gap-2">
          <FieldLabel required>Ke cabang</FieldLabel>
          <BranchChecklist branches={otherBranches} value={companyIds} onChange={handleBranches} />
        </div>

        <div className="flex w-full flex-col gap-2">
          <FieldLabel>Stok di cabang tujuan</FieldLabel>
          <RadioCards options={STOCK_OPTIONS} value={stock} onChange={setStock} />
        </div>

        <p className="w-full rounded-lg bg-[#f7f8fc] px-4 py-3 text-xs leading-[1.6] text-[#6a7789]">
          Foto, kategori, harga, dan deskripsi ikut tersalin. Promo tidak ikut. Produk yang namanya sudah ada di cabang
          tujuan dilewati. Setelah itu tiap cabang bisa mengubah harga dan stoknya sendiri.
        </p>
      </FormDrawer>

      <PromoProductPickerDrawer
        open={isPicking}
        branchId={branchId}
        selected={products}
        includeInactive
        onClose={() => setIsPicking(false)}
        onConfirm={(picked) => {
          setProducts(picked)
          setIsPicking(false)
        }}
      />
    </>
  )
}

function PickedProducts({ products, onPick }: { products: PromoProduct[]; onPick: () => void }) {
  return (
    <div className="flex w-full items-center gap-3 rounded-xl border border-[#e9e9ea] px-4 py-3">
      <p className="line-clamp-2 min-w-0 flex-1 text-sm text-[#20242d]">
        {products.length === 0
          ? 'Belum ada produk dipilih'
          : `${products.length} produk: ${products.map((product) => product.name).join(', ')}`}
      </p>
      <button type="button" onClick={onPick} className="shrink-0 text-sm font-semibold text-[#4e5bd6] hover:underline">
        {products.length === 0 ? 'Pilih' : 'Ubah'}
      </button>
    </div>
  )
}
