import type { ReactNode } from 'react'
import type { Production } from '../../api/production'
import { formatMoney, formatNumber } from '../../utils/currency'
import InfoNote from '../global/InfoNote'
import MaterialCosts, { CostLine } from '../global/MaterialCosts'
import WarningNote from '../global/WarningNote'

/** What the materials cost, and what one good product costs after the failed ones are paid for */
export function ProductionCost({ production }: { production: Production }) {
  const { materials, material_cost, unit_cost, result_quantity, unit } = production
  if (material_cost === null) {
    return (
      <>
        <MaterialsCard production={production} />
        <WarningNote title="Biaya belum bisa dihitung">Ada bahan yang belum punya harga saat produksi ini berjalan.</WarningNote>
      </>
    )
  }
  const result = result_quantity ?? 0
  const extra = unit_cost === null ? 0 : unit_cost - material_cost / result
  return (
    <>
      <MaterialsCard production={production}>
        <div className="flex flex-col gap-3 border-t border-[#ebedf1] pt-3">
          {materials.length > 1 && <CostLine label="Total">{formatMoney(material_cost)}</CostLine>}
          {unit_cost !== null && (
            <>
              <CostLine label={`Modal per 1 ${unit}`}>
                <span className="text-base">{formatMoney(unit_cost)}</span>
              </CostLine>
              <p className="text-xs text-[#6a7789]">
                {formatMoney(material_cost)} dibagi {formatNumber(result)} {unit} yang jadi{extra >= 1 && `, ditambah biaya lain ${formatMoney(extra)}`}.
              </p>
            </>
          )}
        </div>
      </MaterialsCard>
      <StockAverage production={production} />
    </>
  )
}

function MaterialsCard({ production: { materials }, children }: { production: Production; children?: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      <h3 className="text-sm font-semibold text-[#20242d]">Biaya bahan</h3>
      <MaterialCosts materials={materials} />
      {children}
    </section>
  )
}

/** The new products mixed with the ones that were still there. Only for a product with an automatic cost */
function StockAverage({ production: { unit, unit_cost, result_quantity, stock_before, cost_before } }: { production: Production }) {
  if (unit_cost === null || !result_quantity || !stock_before || cost_before === null) return null
  const total = stock_before + result_quantity
  const rows = [
    ['Stok lama', `${formatNumber(stock_before)} x ${formatMoney(cost_before)}`],
    ['Hasil produksi ini', `${formatNumber(result_quantity)} x ${formatMoney(unit_cost)}`],
    [`Rata-rata ${formatNumber(total)} ${unit}`, formatMoney((stock_before * cost_before + result_quantity * unit_cost) / total)],
  ]
  return (
    <InfoNote title="Modal stok di Produk setelah produksi ini">
      {rows.map(([label, value]) => (
        <p key={label} className="flex justify-between gap-3">
          <span className="min-w-0 break-words">{label}</span>
          <b className="shrink-0 font-semibold">{value}</b>
        </p>
      ))}
    </InfoNote>
  )
}
