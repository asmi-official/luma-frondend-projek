import { Link } from 'react-router-dom'
import type { ProductRecipe } from '../../api/product'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import { formatMoney } from '../../utils/currency'
import MaterialCosts, { CostLine } from '../global/MaterialCosts'

type CostBreakdownProps = { recipe: ProductRecipe; extra: number; unit: string }

/** How the cost of one product is worked out from its materials */
export default function CostBreakdown({ recipe: { materials, material_cost, is_produced }, extra, unit }: CostBreakdownProps) {
  const { menus } = useAccess()
  const unpriced = materials.filter(({ cost }) => cost === null)

  return (
    <div className="flex w-full flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      <MaterialCosts materials={materials.map(({ needed, ...material }) => ({ ...material, quantity: needed }))} />
      {canOpenMenu(menus, 'Inventory') &&
        unpriced.map(({ name }) => (
          <Link key={name} to={`${routeByLabel.Inventory}?cari=${encodeURIComponent(name)}`} className="font-semibold break-words text-[#4e5bd6] hover:text-[#3f4bc0]">
            Isi harga {name}
          </Link>
        ))}
      {extra > 0 && <CostLine label="Biaya lain">{formatMoney(extra)}</CostLine>}
      {material_cost !== null && (
        <div className="border-t border-[#ebedf1] pt-3">
          <CostLine label={is_produced ? 'Perkiraan produksi berikutnya' : `Modal per 1 ${unit}`}>
            <span className="text-base">{formatMoney(material_cost + extra)}</span>
          </CostLine>
        </div>
      )}
    </div>
  )
}
