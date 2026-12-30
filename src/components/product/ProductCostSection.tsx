import { Controller, useFormState, useWatch, type Control } from 'react-hook-form'
import type { ProductRecipe } from '../../api/product'
import type { ProductFormValues } from '../../pages/product/types'
import { formatMoney } from '../../utils/currency'
import InfoNote from '../global/InfoNote'
import MenuLink from '../global/MenuLink'
import SegmentedChoice from '../global/SegmentedChoice'
import WarningNote from '../global/WarningNote'
import CostBreakdown from './CostBreakdown'
import { CurrencyField, RequiredMark } from './ProductFormFields'
import { useProductCost } from './useProductCost'

const OPTIONS = [
  { value: 'auto' as const, label: 'Otomatis dari bahan' },
  { value: 'typed' as const, label: 'Isi sendiri' },
]

type ProductCostSectionProps = {
  control: Control<ProductFormValues>
  /** Left out while the product is new, so it has no materials yet */
  productId?: string
}

/** The cost of one product: typed, or worked out from the prices and portions of its materials */
export default function ProductCostSection({ control, productId }: ProductCostSectionProps) {
  const isAuto = useWatch({ control, name: 'auto_cost' })
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex w-full flex-col gap-1.5">
        <p className="flex items-center gap-[3px] text-[13px] font-medium text-[#20242d]">
          Harga Modal (HPP)
          <RequiredMark />
        </p>
        <Controller
          control={control}
          name="auto_cost"
          render={({ field }) => (
            <SegmentedChoice label="Cara mengisi harga modal" options={OPTIONS} value={field.value ? 'auto' : 'typed'} onChange={(value) => field.onChange(value === 'auto')} />
          )}
        />
      </div>
      {isAuto ? <AutoCost control={control} productId={productId} /> : <TypedCost control={control} label="Harga Beli (Modal)" />}
    </div>
  )
}

function TypedCost({ control, label, help }: ProductCostSectionProps & { label: string; help?: string }) {
  return (
    <CurrencyField
      control={control}
      name="cost_price"
      label={label}
      required
      help={help}
      rules={{ required: `${label} wajib diisi`, min: { value: 1, message: `${label} wajib diisi` } }}
    />
  )
}

function AutoCost({ control, productId }: ProductCostSectionProps) {
  const [typedUnit, extra, savedCost] = useWatch({ control, name: ['unit', 'extra_cost', 'cost_price'] })
  const { recipe } = useProductCost(control, productId)
  const unit = typedUnit || 'produk'
  return (
    <>
      {recipe && recipe.materials.length > 0 && <CostBreakdown recipe={recipe} extra={extra} unit={unit} />}
      {productId ? (
        recipe && <CostNote control={control} recipe={recipe} extra={extra} savedCost={savedCost} />
      ) : (
        <>
          <InfoNote>
            Setelah produk disimpan, sambungkan bahannya di <MenuLink menu="Inventory" />. Modalnya lalu dihitung sendiri.
          </InfoNote>
          <TypedCost control={control} label="Modal Sementara" help="Dipakai sampai harga bahannya lengkap" />
        </>
      )}
      <CurrencyField control={control} name="extra_cost" label={`Biaya Lain per 1 ${unit}`} help={`Boleh kosong. Contoh: gas, ongkos kerja per ${unit}.`} />
    </>
  )
}

type CostNoteProps = { control: Control<ProductFormValues>; recipe: ProductRecipe; extra: number; savedCost: number }

/** What the breakdown alone does not say: the cost cannot be worked out yet, is an average, or is about to rise */
function CostNote({ control, recipe: { materials, material_cost, next_material_cost, rising_materials, is_produced }, extra, savedCost }: CostNoteProps) {
  const { dirtyFields } = useFormState({ control })
  if (is_produced) {
    return (
      <InfoNote title={dirtyFields.auto_cost ? 'Modal mengikuti hasil produksi' : `Modal stok sekarang ${formatMoney(savedCost)}`}>
        {dirtyFields.auto_cost ? 'Setelah disimpan, modalnya memakai biaya produksi terakhir.' : 'Rata-rata dari produksi yang sudah selesai. Harga bahan yang baru terhitung di produksi berikutnya.'}
      </InfoNote>
    )
  }
  if (material_cost === null) {
    return (
      <WarningNote title={materials.length === 0 ? 'Belum punya bahan' : 'Modal belum bisa dihitung'}>
        Sementara memakai modal terakhir, {formatMoney(savedCost)}, sampai {materials.length === 0 ? <>bahannya disambungkan di <MenuLink menu="Inventory" /></> : 'harga bahannya lengkap'}.
      </WarningNote>
    )
  }
  if (next_material_cost === null || next_material_cost <= material_cost || rising_materials.length === 0) return null
  return (
    <WarningNote title={`Modal akan naik jadi ${formatMoney(next_material_cost + extra)}`}>
      Setelah stok lama habis, karena harga {rising_materials.join(', ')} naik.
    </WarningNote>
  )
}
