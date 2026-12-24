import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useCopyProducts, type Product } from '../../api/product'
import { branchLabel, useActiveBranch } from '../../hooks/useActiveBranch'
import { useAccess } from '../../hooks/useAccess'
import { getApiErrorMessage } from '../../lib/apiError'
import { describeMissingCategories, summarizeCopy, type CopyProductsResult } from '../../lib/copyToBranch'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import type { PromoProduct } from '../../pages/data-master/event-promo/types'
import PromoProductPickerDrawer from '../data-master/event-promo/PromoProductPickerDrawer'
import { toPromoProduct } from '../data-master/event-promo/toPromoProduct'
import CheckboxList from '../global/CheckboxList'
import FieldLabel from '../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import PickedItems from '../global/PickedItems'
import RadioCards from '../global/RadioCards'
import TextLink from '../global/TextLink'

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

const EXISTING_OPTIONS = [
  { value: 'update' as const, title: 'Perbarui', description: 'Nama, foto, dan kategori disamakan. Stok tetap' },
  { value: 'skip' as const, title: 'Lewati', description: 'Hanya produk baru yang masuk' },
]

const PRICE_OPTIONS = [
  { value: 'keep' as const, title: 'Harga cabang tetap', description: 'Untuk harga yang beda tiap wilayah' },
  { value: 'same' as const, title: 'Samakan harga', description: 'Ikut harga di cabang ini' },
]

/** Copies products of one branch to other branches, with their photo, category and prices */
export default function CopyProductsDrawer({ branchId, target, onClose, onCopied }: CopyProductsDrawerProps) {
  const { branches } = useActiveBranch()
  const otherBranches = branches.filter((branch) => branch.id !== branchId)

  const [scope, setScope] = useState<'all' | 'picked'>(target.product ? 'picked' : 'all')
  const [products, setProducts] = useState<PromoProduct[]>(target.product ? [toPromoProduct(target.product)] : [])
  const [companyIds, setCompanyIds] = useState<string[]>(otherBranches.length === 1 ? [otherBranches[0].id] : [])
  const [existing, setExisting] = useState<'update' | 'skip'>('update')
  const [price, setPrice] = useState<'keep' | 'same'>('keep')
  const [isPicking, setIsPicking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [incomplete, setIncomplete] = useState<CopyProductsResult[] | null>(null)
  const copyProducts = useCopyProducts()

  const handleBranches = (ids: string[]) => {
    setCompanyIds(ids)
    setError(null)
  }

  const handleCopied = (results: CopyProductsResult[]) => {
    // Stays open, so what still has to be done is not lost with a message that disappears
    if (describeMissingCategories(results)) return setIncomplete(results)
    onCopied(summarizeCopy(results, 'produk'))
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (scope === 'picked' && products.length === 0) return setError('Pilih minimal 1 produk')
    if (companyIds.length === 0) return setError('Pilih minimal 1 cabang tujuan')

    setError(null)
    setIncomplete(null)
    copyProducts.mutate(
      {
        from_company_id: branchId,
        company_ids: companyIds,
        product_ids: scope === 'picked' ? products.map((product) => product.id) : undefined,
        update_existing: existing === 'update',
        update_price: existing === 'update' && price === 'same',
      },
      { onSuccess: handleCopied, onError: (failure) => setError(getApiErrorMessage(failure)) },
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
        {incomplete && <MissingCategoriesNotice results={incomplete} />}

        <div className="flex w-full flex-col gap-2">
          <FieldLabel>Produk yang disalin</FieldLabel>
          <RadioCards options={SCOPE_OPTIONS} value={scope} onChange={setScope} />
          {scope === 'picked' && (
            <PickedItems names={products.map((product) => product.name)} itemLabel="produk" onPick={() => setIsPicking(true)} />
          )}
        </div>

        <div className="flex w-full flex-col gap-2">
          <FieldLabel required>Ke cabang</FieldLabel>
          <CheckboxList
            options={otherBranches.map((branch) => ({ id: branch.id, label: branchLabel(branch) }))}
            itemLabel="cabang"
            value={companyIds}
            onChange={handleBranches}
          />
        </div>

        <div className="flex w-full flex-col gap-2">
          <FieldLabel>Produk yang sudah ada di sana</FieldLabel>
          <RadioCards options={EXISTING_OPTIONS} value={existing} onChange={setExisting} />
        </div>

        {existing === 'update' && (
          <div className="flex w-full flex-col gap-2">
            <FieldLabel>Harga produk yang sudah ada</FieldLabel>
            <RadioCards options={PRICE_OPTIONS} value={price} onChange={setPrice} />
          </div>
        )}

        <p className="w-full rounded-lg bg-[#f7f8fc] px-4 py-3 text-xs leading-[1.6] text-[#6a7789]">
          Kategorinya harus sudah ada di cabang tujuan. Produk yang kategorinya belum ada di sana dilewati. Produk baru
          tersalin lengkap dengan harga dan stoknya, promo tidak ikut, dan menyalin lagi tidak membuat produk dobel.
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

/** What was copied, and which categories to copy first for the rest */
function MissingCategoriesNotice({ results }: { results: CopyProductsResult[] }) {
  const { menus } = useAccess()
  const ref = useRef<HTMLDivElement>(null)

  // The submit button is far below on a phone, so the notice would appear out of sight
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'center' })
  }, [results])

  return (
    <div ref={ref} role="status" className="flex w-full flex-col items-start gap-1.5 rounded-lg border border-[#ffe7bd] bg-[#fff6e6] px-4 py-3">
      <p className="text-sm font-semibold text-[#20242d]">{summarizeCopy(results, 'produk')}</p>
      <p className="text-xs leading-[1.6] break-words text-[#6a7789]">{describeMissingCategories(results)}</p>
      {canOpenMenu(menus, 'Kategori') && <TextLink to={routeByLabel.Kategori}>Buka Kategori</TextLink>}
    </div>
  )
}
