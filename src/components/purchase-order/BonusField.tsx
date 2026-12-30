import { Gift, Trash2 } from 'lucide-react'
import { useState } from 'react'
import AmountInput from '../global/AmountInput'
import CountInput from '../global/CountInput'
import LabeledField from '../global/LabeledField'
import RupiahInput from '../global/RupiahInput'
import { MaterialPicker } from './MaterialPicker'
import { boughtUnit, toBonusLine, type OrderLine } from './purchaseOrderForm'

type BonusFieldProps = {
  branchId: string
  /** What is bought, because a supplier often gives more of the same */
  lines: OrderLine[]
  bonuses: OrderLine[]
  discount: number | null
  onChange: (bonuses: OrderLine[]) => void
  onDiscount: (discount: number | null) => void
  errors: { bonuses?: string; discount?: string }
}

/** Free goods and money the supplier takes off. Behind a button, because most orders have neither */
export function BonusField({ branchId, lines, bonuses, discount, onChange, onDiscount, errors }: BonusFieldProps) {
  const [isOpened, setIsOpened] = useState(false)
  const isOpen = isOpened || bonuses.length > 0 || discount !== null
  if (!isOpen) {
    return (
      <button type="button" onClick={() => setIsOpened(true)} className="flex w-full items-center gap-3 rounded-xl border border-dashed border-[#cbced2] px-4 py-3 text-left hover:border-[#4e5bd6]">
        <Gift size={18} className="shrink-0 text-[#4e5bd6]" />
        <span className="min-w-0 text-[13px] leading-[1.5] text-[#6a7789]">
          <span className="block text-sm font-semibold text-[#4e5bd6]">Ada Bonus atau Potongan?</span>
          Barang gratis atau potongan harga dari supplier.
        </span>
      </button>
    )
  }
  return (
    <section className="flex w-full flex-col gap-4 rounded-xl border border-[#ebedf1] bg-[#fafafb] p-4">
      <div>
        <h3 className="text-sm font-semibold text-[#20242d]">Bonus dan potongan dari supplier</h3>
        <p className="pt-0.5 text-xs leading-[1.5] text-[#6a7789]">Bonusnya masuk stok sendiri, dan nanti bisa dibagikan ke SO atau customer mana pun.</p>
      </div>
      <LabeledField label="Barang gratis" isOptional error={errors.bonuses}>
        <MaterialPicker branchId={branchId} picked={bonuses} suggested={lines} placeholder="Cari barang bonusnya..." newLabel="Bonus Barang Baru" onAdd={(line) => onChange([...bonuses, toBonusLine(line)])}>
        {bonuses.map((line) => (
          <BonusLine key={line.name} line={line} onChange={(quantity) => onChange(bonuses.map((bonus) => (bonus === line ? { ...line, quantity } : bonus)))} onRemove={() => onChange(bonuses.filter((bonus) => bonus !== line))} />
        ))}
        </MaterialPicker>
      </LabeledField>
      <LabeledField label="Potongan harga" isOptional error={errors.discount}>
        <RupiahInput label="Potongan harga dari supplier" placeholder="0" value={discount} onChange={onDiscount} hasError={Boolean(errors.discount)} />
      </LabeledField>
    </section>
  )
}

function BonusLine({ line, onChange, onRemove }: { line: OrderLine; onChange: (quantity: number) => void; onRemove: () => void }) {
  const Input = line.is_packed ? CountInput : AmountInput
  return (
    <div className="flex items-center gap-2 rounded-xl border border-[#ebedf1] bg-white py-2.5 pr-1.5 pl-3.5">
      <p className="min-w-0 flex-1 text-[13px] font-semibold break-words text-[#20242d]">{line.name}</p>
      <div className="w-[130px] shrink-0">
        <Input label={`Jumlah bonus ${line.name}`} unit={boughtUnit(line)} value={line.quantity} onChange={onChange} />
      </div>
      <button type="button" onClick={onRemove} aria-label={`Hapus bonus ${line.name}`} className="flex size-9 shrink-0 items-center justify-center text-[#d1293d]">
        <Trash2 size={16} />
      </button>
    </div>
  )
}
