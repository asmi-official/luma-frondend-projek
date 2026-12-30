import type { ReactNode } from 'react'
import { useUnits } from '../../api/unit'
import { formatMoney } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'
import { toReadableQuantity } from '../../utils/unit'

export type MaterialCost = {
  name: string
  /** The unit `quantity` is counted in */
  unit: string
  quantity: number
  /** For the whole quantity; null = the purchase has no price */
  cost: number | null
}

/** One line of a calculation: name on the left, money on the right, how it was worked out below */
export function CostLine({ label, detail, children }: { label: string; detail?: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <div className="min-w-0">
        <p className="font-medium break-words text-[#20242d]">{label}</p>
        {detail && <p className="text-xs text-[#6a7789]">{detail}</p>}
      </div>
      <div className="shrink-0 text-right font-semibold text-[#20242d]">{children}</div>
    </div>
  )
}

/** What each material costs: 18 gram x Rp 120.000 per kg */
export default function MaterialCosts({ materials }: { materials: MaterialCost[] }) {
  const { units } = useUnits()
  const describe = ({ quantity, unit, cost }: MaterialCost) => {
    const shown = toReadableQuantity(quantity, unit, units)
    const amount = `${formatQuantity(shown.quantity)} ${shown.unit}`
    if (cost === null || quantity <= 0) return amount
    return `${amount} x ${formatMoney(cost / quantity)}${shown.unit === unit ? '' : ` per ${unit}`}`
  }

  return materials.map((material) => (
    <CostLine key={`${material.name} ${material.unit}`} label={material.name} detail={describe(material)}>
      {material.cost === null ? <span className="text-[#d1293d]">Belum ada harga</span> : formatMoney(material.cost)}
    </CostLine>
  ))
}
