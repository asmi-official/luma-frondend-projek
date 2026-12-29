import { ShoppingBag } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { MaterialPlan } from '../../api/production'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import { formatNumber } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'
import FieldLabel from '../global/FieldLabel'
import InfoNote from '../global/InfoNote'
import MenuLink from '../global/MenuLink'
import PanelButton from '../global/PanelButton'
import type { NewPurchaseOrder } from '../purchase-order/purchaseOrderForm'
import { toMissingLines } from './productionStatus'

type MaterialPlanCardProps = { plan: MaterialPlan; quantity: number; unit: string }

/** The materials a production takes, and what to do when there are not enough of them */
export function MaterialPlanCard({ plan, quantity, unit }: MaterialPlanCardProps) {
  const missing = toMissingLines(plan)
  if (plan.materials.length === 0) {
    return (
      <div className="w-full rounded-lg border border-[#f1d8c5] bg-[#fff4e8] px-3 py-2.5 text-[13px] leading-[1.5] text-[#8a5a3c]">
        <p className="font-semibold">Belum punya bahan</p>
        Sambungkan bahan dan takarannya dulu di <MenuLink menu="Inventory" />.
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <FieldLabel hint="Dihitung sendiri dari takaran di Inventory.">Bahan yang dipakai</FieldLabel>
      {missing.length > 0 && (
        <div role="alert" className="rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2.5 text-[13px] leading-[1.5] text-[#c83e50]">
          <p className="font-semibold">
            Bahan belum cukup untuk {formatNumber(quantity)} {unit}
          </p>
          Paling banyak bisa dibuat {formatNumber(plan.max)} {unit}.
        </div>
      )}
      <ul className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.4]">
        {plan.materials.map(({ name, unit: materialUnit, needed, stock, short }) => (
          <li key={name} className="flex justify-between gap-3">
            <span className="min-w-0">
              <span className="block font-medium break-words text-[#20242d]">{name}</span>
              <span className="text-xs text-[#6a7789]">
                Stok {formatQuantity(stock)} {materialUnit}
              </span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block font-semibold text-[#20242d]">
                {formatQuantity(needed)} {materialUnit}
              </span>
              {short > 0 && (
                <span className="text-xs text-[#d1293d]">
                  Kurang {formatQuantity(short)} {materialUnit}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
      {missing.length > 0 ? <OrderMissing lines={missing} /> : <InfoNote>Stok bahan berkurang begitu produksi dimulai. Yang lama dibeli dipakai lebih dulu.</InfoNote>}
    </div>
  )
}

function OrderMissing({ lines }: Pick<NewPurchaseOrder, 'lines'>) {
  const { menus } = useAccess()
  const navigate = useNavigate()
  const canOrder = canOpenMenu(menus, 'Purchase Order')
  const state: NewPurchaseOrder = { lines }
  return (
    <>
      {canOrder && (
        <div className="flex">
          <PanelButton isOutlined icon={<ShoppingBag size={18} />} onClick={() => navigate(routeByLabel['Purchase Order'], { state })}>
            Buat PO untuk yang kurang
          </PanelButton>
        </div>
      )}
      <p className="text-xs leading-[1.5] text-[#6a7789]">{canOrder ? 'Atau kurangi jumlahnya dulu, sisanya dibuat setelah bahan datang.' : 'Kurangi jumlahnya dulu, sisanya dibuat setelah bahan datang.'}</p>
    </>
  )
}
