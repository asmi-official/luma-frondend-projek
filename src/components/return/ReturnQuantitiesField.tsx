import { formatMoney, formatRupiahWithPrefix } from '../../utils/currency'
import { boughtPrice, capitalize, describePacked, formatPacked } from '../../utils/pack'
import { formatQuantity } from '../../utils/quantity'
import { QuantityField } from '../delivery-order/QuantityField'
import StatusPill from '../global/StatusPill'
import { correctedQuantity, valueOf, type ReturnGoods, type ReturnQuantities } from './returnGoods'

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
      {goods.map((item) => {
        const { item_id, name, unit, pack_unit, pack_size, price, rest } = item
        const quantity = value[item_id] ?? 0
        return (
          <QuantityField
            key={item_id}
            name={name}
            note={`${capitalize(restLabel)} ${describePacked({ ...item, quantity: rest })}`}
            label="Dikembalikan"
            unit={unit}
            pack_unit={pack_unit}
            pack_size={pack_size}
            max={rest}
            hasDecimals={hasDecimals}
            value={quantity}
            onChange={(next) => onChange({ ...value, [item_id]: next })}
            pill={quantity > 0 && <StatusPill tone="amber">{formatPacked({ ...item, quantity })}</StatusPill>}
          >
            {showsMoney && quantity > 0 && (
              <div className="text-xs leading-[1.6] text-[#6a7789]">
                {pack_unit && pack_size && (
                  // Loose units out of a karton are worth their share of it, not the price of a loose one
                  <p>
                    Harga per {pack_unit} {formatMoney(boughtPrice({ ...item, quantity: pack_size }))}, dibagi isi {formatQuantity(pack_size)} jadi {formatMoney(price)} per {unit}
                  </p>
                )}
                <p>
                  {describeValue(item, quantity)} = <b className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(Math.round(valueOf(item, quantity)))}</b>
                </p>
                {correctedQuantity(item, quantity) > 0 && <p>Selisih harganya sudah ditagih lewat debit note, jadi dihitung dengan harga yang benar.</p>}
              </div>
            )}
          </QuantityField>
        )
      })}
    </div>
  )
}

/** "10 botol x Rp 5.000 + 2 botol x Rp 4.500" when a part was claimed as too expensive */
function describeValue(item: ReturnGoods, quantity: number) {
  const corrected = correctedQuantity(item, quantity)
  const parts = [[quantity - corrected, item.price], [corrected, item.claimed?.agreed_price ?? 0]].filter(([count]) => count > 0)
  return parts.map(([count, price]) => `${formatQuantity(count)} ${item.unit} x ${formatMoney(price)}`).join(' + ')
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
