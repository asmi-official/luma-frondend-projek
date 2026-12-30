import { Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import type { AgreedPrice } from '../../api/supplierAgreement'
import { formatMoney, formatRupiahWithPrefix } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'
import AmountInput from '../global/AmountInput'
import CountInput from '../global/CountInput'
import LabeledField from '../global/LabeledField'
import { AddPackButton, NEW_PACK, PackFields } from '../global/PackFields'
import RupiahInput from '../global/RupiahInput'
import SegmentedChoice from '../global/SegmentedChoice'
import { AgreedPriceNote } from './AgreedPriceNote'
import { boughtUnit, buyLoose, buyPacked, lineTotal, stockAmount, type OrderLine } from './purchaseOrderForm'

type OrderLineCardProps = { line: OrderLine; /** What the supplier agreed it costs */ agreed?: AgreedPrice; onChange: (line: OrderLine) => void; onRemove: () => void }

/** One material of the order: in which unit it is bought, how much, and for what price */
export function OrderLineCard({ line, agreed, onChange, onRemove }: OrderLineCardProps) {
  const { name, unit, quantity, pack, is_packed } = line
  const change = (part: Partial<OrderLine>) => onChange({ ...line, ...part })
  const bought = boughtUnit(line)

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-3.5 text-[13px]">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm font-semibold break-words text-[#20242d]">{name}</p>
        <button type="button" onClick={onRemove} aria-label={`Hapus ${name}`} className="-m-2 flex size-9 shrink-0 items-center justify-center text-[#d1293d]">
          <Trash2 size={16} />
        </button>
      </div>
      {!pack && <AddPackButton onClick={() => onChange(buyPacked({ ...line, pack: { ...NEW_PACK, isNew: true } }))} />}
      {pack?.isNew && <PackFields hasDecimals smallUnit={unit} value={pack} onChange={(next) => change({ pack: { ...next, isNew: true } })} onRemove={() => onChange({ ...buyLoose(line), pack: null })} />}
      {pack && !pack.isNew && (
        <LabeledField label="Dibeli per">
          <SegmentedChoice
            label={`${name} dibeli per`}
            options={[{ value: 'pack', label: pack.unit }, { value: 'loose', label: unit }]}
            value={is_packed ? 'pack' : 'loose'}
            onChange={(choice) => onChange(choice === 'pack' ? buyPacked(line) : buyLoose(line))}
          />
        </LabeledField>
      )}
      <div className="grid grid-cols-2 items-start gap-2.5">
        <LabeledField label="Jumlah">
          {is_packed ? (
            <CountInput label={`Jumlah ${name}`} unit={bought} value={quantity} max={10_000_000} onChange={(next) => change({ quantity: next })} />
          ) : (
            <AmountInput label={`Jumlah ${name}`} unit={bought} value={quantity} onChange={(next) => change({ quantity: next })} />
          )}
        </LabeledField>
        {is_packed && pack && !pack.isNew ? (
          <LabeledField label={`Isi per ${pack.unit}`}>
            <AmountInput label={`Isi per ${pack.unit} ${name}`} unit={unit} value={pack.size} onChange={(size) => change({ pack: { ...pack, size } })} hasError={pack.size <= 1} />
          </LabeledField>
        ) : (
          <PriceField line={line} onChange={change} />
        )}
      </div>
      {is_packed && !pack?.isNew && <PriceField line={line} onChange={change} />}
      {agreed && <AgreedPriceNote line={line} agreed={agreed} onUse={(price) => change({ price })} />}
      {is_packed && quantity > 0 && pack!.size > 1 && (
        <Row label="Yang akan datang">
          {formatQuantity(stockAmount(line))} {unit}
        </Row>
      )}
      <Row label="Subtotal">{formatRupiahWithPrefix(lineTotal(line))}</Row>
    </div>
  )
}

function PriceField({ line, onChange }: { line: OrderLine; /** What the supplier agreed it costs */ agreed?: AgreedPrice; onChange: (part: Partial<OrderLine>) => void }) {
  const { name, unit, price, pack, is_packed } = line
  const perUnit = is_packed && pack && pack.size > 1 && price ? `Jadi ${formatMoney(price / pack.size)} per ${unit}` : undefined
  return (
    <LabeledField label={`Harga per ${boughtUnit(line)}`} hint={perUnit}>
      <RupiahInput label={`Harga ${name}`} placeholder="0" value={price} onChange={(next) => onChange({ price: next })} />
    </LabeledField>
  )
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <p className="flex justify-between gap-3 text-[#6a7789]">
    {label}
    <span className="font-semibold text-[#20242d]">{children}</span>
  </p>
)
