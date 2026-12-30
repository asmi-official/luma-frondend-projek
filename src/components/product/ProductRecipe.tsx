import { useQuery } from '@tanstack/react-query'
import { productRecipeOptions } from '../../api/product'
import { useUnits } from '../../api/unit'
import { formatNumber } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'
import { toReadableQuantity } from '../../utils/unit'
import MenuLink from '../global/MenuLink'
import WarningNote from '../global/WarningNote'

type ProductRecipeProps = {
  /** Left out while the product is new, so it has no materials yet */
  productId?: string
  unit: string
}

/** The materials of one product, as set in Inventory, and how many can be made of what is left */
export default function ProductRecipe({ productId, unit }: ProductRecipeProps) {
  const { units } = useUnits()
  const { data: recipe, isError } = useQuery({ ...productRecipeOptions(productId ?? ''), enabled: Boolean(productId) })
  if (isError) return <p className="text-[13px] text-[#d1293d]">Bahannya gagal dimuat. Produknya tetap bisa disimpan.</p>
  if (productId && !recipe) return <p className="text-[13px] text-[#8f99a7]">Memuat bahan...</p>

  if (!recipe?.materials.length) {
    return (
      <WarningNote title="Belum punya bahan">
        Produk tetap bisa disimpan, tapi belum bisa dijual. Setelah disimpan, sambungkan bahannya di <MenuLink menu="Inventory" />.
      </WarningNote>
    )
  }

  const describeNeed = (needed: number, materialUnit: string) => {
    const shown = toReadableQuantity(needed, materialUnit, units)
    return `${formatQuantity(shown.quantity)} ${shown.unit}`
  }

  return (
    <div className="flex w-full flex-col gap-2 text-[13px] leading-[1.5]">
      <div>
        <p className="font-medium text-[#20242d]">Bahan per 1 {unit}</p>
        <p className="text-xs text-[#6a7789]">
          Takarannya diatur di <MenuLink menu="Inventory" />.
        </p>
      </div>
      <div className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
        {recipe.materials.map(({ name, unit: materialUnit, needed, stock }) => (
          <p key={name} className="flex justify-between gap-3">
            <span className="min-w-0">
              <span className="block font-medium break-words text-[#20242d]">{name}</span>
              <span className={`text-xs ${stock < needed ? 'text-[#d1293d]' : 'text-[#6a7789]'}`}>
                Sisa {formatQuantity(stock)} {materialUnit}
              </span>
            </span>
            <span className="shrink-0 font-semibold text-[#20242d]">
              {describeNeed(needed, materialUnit)}
            </span>
          </p>
        ))}
        <p className="flex justify-between gap-3 border-t border-[#ebedf1] pt-3 text-[#6a7789]">
          Bisa dibuat sekarang
          <span className={`font-semibold ${recipe.max > 0 ? 'text-[#149042]' : 'text-[#d1293d]'}`}>
            {formatNumber(recipe.max)} {unit}
          </span>
        </p>
      </div>
    </div>
  )
}
