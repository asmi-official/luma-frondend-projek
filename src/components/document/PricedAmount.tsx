import { formatMoney } from '../../utils/currency'
import { boughtPrice, formatPacked, splitPacks, type PackedAmount } from '../../utils/pack'

/** The amount and price of a line as its PDF has them, so the two can be compared: 10 karton x Rp 576.000 */
export default function PricedAmount({ item: { price, ...item } }: { item: PackedAmount & { price?: number } }) {
  const { quantity, unit, pack_unit, pack_size } = item
  const isWhole = Boolean(pack_unit && pack_size) && splitPacks(quantity, pack_size!).loose === 0
  return (
    <span className="max-w-[60%] shrink-0 text-right">
      {formatPacked(item)}
      {pack_unit && <span className="block font-normal text-[#6a7789]">1 {pack_unit} isi {pack_size} {unit}</span>}
      {price !== undefined && (
        <span className="block font-normal text-[#6a7789]">
          x {formatMoney(isWhole ? boughtPrice({ ...item, price }) : price)}
          {pack_unit && !isWhole && ` per ${unit}`}
        </span>
      )}
    </span>
  )
}
