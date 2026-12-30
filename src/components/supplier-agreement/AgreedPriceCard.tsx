import { Trash2 } from 'lucide-react'
import { formatQuantity } from '../../utils/quantity'
import LabeledField from '../global/LabeledField'
import { AddPackButton, NEW_PACK, PackFields } from '../global/PackFields'
import RupiahInput from '../global/RupiahInput'
import type { PriceLine } from './agreementForm'

type AgreedPriceCardProps = { line: PriceLine; onChange: (line: PriceLine) => void; onRemove: () => void }

/** The agreed price of one product, per karton or per small unit. A price means something else in another unit, so it starts empty then */
export function AgreedPriceCard({ line, onChange, onRemove }: AgreedPriceCardProps) {
  const { name, unit, pack, price } = line
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-3.5 text-[13px]">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm font-semibold break-words text-[#20242d]">{name}</p>
        <button type="button" onClick={onRemove} aria-label={`Hapus ${name}`} className="-m-2 flex size-9 shrink-0 items-center justify-center text-[#d1293d]">
          <Trash2 size={16} />
        </button>
      </div>
      {pack ? (
        <PackFields hasDecimals smallUnit={unit} value={pack} onChange={(next) => onChange({ ...line, pack: next })} onRemove={() => onChange({ ...line, pack: null, price: null })} />
      ) : (
        <AddPackButton onClick={() => onChange({ ...line, pack: NEW_PACK, price: null })} />
      )}
      <LabeledField label="Harga" hint={pack ? `per ${pack.unit}${pack.size > 1 ? `, isi ${formatQuantity(pack.size)} ${unit}` : ''}` : `per ${unit}`}>
        <RupiahInput label={`Harga ${name}`} value={price} onChange={(next) => onChange({ ...line, price: next })} />
      </LabeledField>
    </div>
  )
}
