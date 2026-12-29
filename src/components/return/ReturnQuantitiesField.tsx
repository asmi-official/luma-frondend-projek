import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'
import { QuantityField } from '../delivery-order/QuantityField'
import type { ReturnGoods, ReturnQuantities } from './returnGoods'

type ReturnQuantitiesFieldProps = {
  goods: ReturnGoods[]
  value: ReturnQuantities
  onChange: (quantities: ReturnQuantities) => void
  /** Before the most that can be returned, e.g. "belum dikirim" */
  restLabel: string
  /** Amounts like 2,5 liter */
  hasDecimals?: boolean
  /** When money goes back: what each amount is worth */
  showsMoney?: boolean
}

/** How much of each product is returned, as both sides agreed */
export function ReturnQuantitiesField({ goods, value, onChange, restLabel, hasDecimals, showsMoney = false }: ReturnQuantitiesFieldProps) {
  return (
    <div className="flex w-full flex-col gap-4">
      <button type="button" onClick={() => onChange(Object.fromEntries(goods.map(({ item_id, rest }) => [item_id, rest])))} className="-mb-2 h-8 self-end px-1 text-[13px] font-semibold text-[#4e5bd6]">
        Isi Semua
      </button>
      {goods.map(({ item_id, name, unit, price, rest }) => {
        const quantity = value[item_id] ?? 0
        return (
          <div key={item_id} className="flex flex-col gap-1.5">
            <QuantityField name={name} unit={unit} rest={rest} restLabel={restLabel} hasDecimals={hasDecimals} value={quantity} onChange={(next) => onChange({ ...value, [item_id]: next })} />
            {showsMoney && quantity > 0 && (
              <p className="text-xs text-[#6a7789]">
                {formatQuantity(quantity)} x {formatRupiahWithPrefix(price)} = {formatRupiahWithPrefix(Math.round(quantity * price))}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}

/** The money that goes back, large enough to check before it is sent */
export function MoneyTotal({ label, amount }: { label: string; amount: number }) {
  return (
    <p className="flex w-full justify-between gap-3 rounded-xl border border-[#4e5bd6] px-4 py-3 text-[15px] font-semibold text-[#20242d]">
      <span>{label}</span>
      <span className="shrink-0">{formatRupiahWithPrefix(amount)}</span>
    </p>
  )
}
