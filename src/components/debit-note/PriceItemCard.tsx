import type { PriceChoice } from '../../api/debitNote'
import { formatMoney, formatRupiahWithPrefix } from '../../utils/currency'
import { formatPacked } from '../../utils/pack'
import LabeledField from '../global/LabeledField'
import RupiahInput from '../global/RupiahInput'
import { differenceOf, isAsAgreed, isTooHigh } from './priceClaim'

type PriceItemCardProps = { item: PriceChoice['items'][number]; value: number | null; onChange: (price: number | null) => void }

/** What came in, what it cost, and what it should have cost */
export function PriceItemCard({ item, value, onChange }: PriceItemCardProps) {
  const { name, received, refunded, quantity, billed_price, pack_unit, unit } = item
  const per = `per ${pack_unit ?? unit}`
  const difference = differenceOf(item, value)
  return (
    <div className="flex w-full flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      <div className="break-words">
        <p className="text-sm font-semibold text-[#20242d]">{name}</p>
        <p className="text-[#6a7789]">
          {formatPacked({ ...item, quantity: received })} diterima{refunded > 0 && `, ${formatPacked({ ...item, quantity: refunded })} di-return`}, harga di PO {formatMoney(billed_price)}
        </p>
      </div>
      <LabeledField label="Harga yang benar" isOptional error={isTooHigh(item, value) ? 'Harus lebih murah dari harga di PO' : undefined} hint={value !== null && isAsAgreed(item, value) ? `${per}, dari kesepakatan ${item.agreement_no}` : per}>
        <RupiahInput label={`Harga ${name} yang benar`} value={value} onChange={onChange} hasError={isTooHigh(item, value)} />
      </LabeledField>
      {difference > 0 && (
        <p className="flex justify-between gap-4 text-[#6a7789]">
          <span>{formatPacked({ ...item, quantity })} x {formatMoney(billed_price - value!)}</span>
          <span className="shrink-0 font-semibold text-[#20242d]">{formatRupiahWithPrefix(difference)}</span>
        </p>
      )}
    </div>
  )
}
