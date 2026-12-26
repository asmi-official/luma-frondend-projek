import { useState, type FormEvent } from 'react'
import { useCopyProducts, type Product } from '../../api/product'
import { branchLabel, useActiveBranch } from '../../hooks/useActiveBranch'
import { getApiErrorMessage } from '../../lib/apiError'
import type { PromoProduct } from '../../pages/data-master/event-promo/types'
import PromoProductPickerDrawer from '../data-master/event-promo/PromoProductPickerDrawer'
import { toPromoProduct } from '../data-master/event-promo/toPromoProduct'
import CopyReport from '../copy/CopyReport'
import CheckboxList from '../global/CheckboxList'
import FieldLabel from '../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import PickedItems from '../global/PickedItems'
import RadioCards from '../global/RadioCards'
import MenuLink from '../global/MenuLink'

/** One product from its row menu, or null to choose in the drawer */
export type CopyProductsTarget = { product: Product | null }

type CopyProductsDrawerProps = {
  /** Source branch */
  branchId: string
  target: CopyProductsTarget
  /** Notification of an earlier copy, to show its report above the form */
  reportId?: string | null
  onClose: () => void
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

/** Copies products of one branch to other branches. Closes once it has started; CopyProgressCard shows how far it is */
export default function CopyProductsDrawer({ branchId, target, reportId, onClose }: CopyProductsDrawerProps) {
  const { branches } = useActiveBranch()
  const otherBranches = branches.filter((branch) => branch.id !== branchId)

  const [scope, setScope] = useState<'all' | 'picked'>(target.product ? 'picked' : 'all')
  const [products, setProducts] = useState<PromoProduct[]>(target.product ? [toPromoProduct(target.product)] : [])
  const [companyIds, setCompanyIds] = useState<string[]>(otherBranches.length === 1 ? [otherBranches[0].id] : [])
  const [existing, setExisting] = useState<'update' | 'skip'>('update')
  const [price, setPrice] = useState<'keep' | 'same'>('keep')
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
        update_existing: existing === 'update',
        update_price: existing === 'update' && price === 'same',
      },
      { onSuccess: onClose, onError: (failure) => setError(getApiErrorMessage(failure)) },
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
        submitLabel={copyProducts.isPending ? 'Memulai...' : 'Salin Produk'}
        isSaving={copyProducts.isPending}
      >
        {reportId && <CopyReport key={reportId} notificationId={reportId} />}
        <FormErrorMessage message={error} />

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
          Kategorinya harus sudah ada di cabang tujuan; salin dulu lewat <MenuLink menu="Kategori" />. Produk yang kategorinya belum ada di sana dilewati. Produk baru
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
