import { useQuery } from '@tanstack/react-query'
import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { materialsOptions } from '../../api/purchaseOrder'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { formatRupiahWithPrefix } from '../../utils/currency'
import AmountInput from '../global/AmountInput'
import LabeledField from '../global/LabeledField'
import { dialogInputSx } from '../global/inputStyles'
import RupiahInput from '../global/RupiahInput'
import SearchableSelect from '../global/SearchableSelect'
import { NewMaterial } from './NewMaterial'
import { hasMaterial, lineTotal, orderTotal, type OrderLine } from './purchaseOrderForm'

type OrderLinesFieldProps = {
  branchId: string
  lines: OrderLine[]
  onChange: (lines: OrderLine[]) => void
  error?: string
}

/** What is ordered: picked from what the branch bought before, or described once as a new material */
export function OrderLinesField({ branchId, lines, onChange, error }: OrderLinesFieldProps) {
  const [search, setSearch] = useState('')
  const [isAddingNew, setIsAddingNew] = useState(false)
  const keyword = useDebouncedValue(search.trim())
  const { data, isFetching } = useQuery({ ...materialsOptions({ company_id: branchId, search: keyword || undefined }), enabled: Boolean(branchId) })
  const options = (data ?? []).filter(({ name }) => !hasMaterial(lines, name)).map((material) => ({ value: material.name, label: `${material.name} (${material.unit})`, material }))

  const add = (line: OrderLine) => onChange([...lines, line])
  const update = (name: string, change: Partial<OrderLine>) => onChange(lines.map((line) => (line.name === name ? { ...line, ...change } : line)))

  return (
    <LabeledField label="Barang" error={error}>
      <SearchableSelect
        // A new key empties the field after each pick, ready for the next one
        key={lines.map(({ name }) => name).join()}
        value=""
        onChange={(_, option) => option && add({ name: option.material.name, unit: option.material.unit, quantity: 0, price: option.material.last_price })}
        options={options}
        onSearchChange={setSearch}
        loading={isFetching}
        placeholder="Cari bahan yang pernah dibeli..."
        noOptionsText="Tidak ada di daftar. Tekan Bahan Baru di bawah"
        sx={dialogInputSx}
      />
      {lines.map((line) => (
        <LineCard key={line.name} line={line} onChange={(change) => update(line.name, change)} onRemove={() => onChange(lines.filter(({ name }) => name !== line.name))} />
      ))}
      <button
        type="button"
        onClick={() => setIsAddingNew(true)}
        className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#4e5bd6] text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
      >
        <Plus size={16} />
        Bahan Baru
      </button>
      {lines.length > 0 && (
        <p className="flex items-center justify-between gap-3 pt-2 text-[15px] font-semibold text-[#20242d]">
          Total
          <span className="text-[17px] text-[#4e5bd6]">{formatRupiahWithPrefix(orderTotal(lines))}</span>
        </p>
      )}
      {isAddingNew && (
        <NewMaterial
          branchId={branchId}
          lines={lines}
          onClose={() => setIsAddingNew(false)}
          onAdd={(line) => {
            add(line)
            setIsAddingNew(false)
          }}
        />
      )}
    </LabeledField>
  )
}

function LineCard({ line, onChange, onRemove }: { line: OrderLine; onChange: (change: Partial<OrderLine>) => void; onRemove: () => void }) {
  const { name, unit, quantity, price } = line
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-3.5 text-[13px]">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm font-semibold break-words text-[#20242d]">{name}</p>
        <button type="button" onClick={onRemove} aria-label={`Hapus ${name}`} className="-m-2 flex size-9 shrink-0 items-center justify-center text-[#d1293d]">
          <Trash2 size={16} />
        </button>
      </div>
      <div className="grid grid-cols-2 items-end gap-2.5">
        <LabeledField label="Jumlah">
          <AmountInput label={`Jumlah ${name}`} unit={unit} value={quantity} onChange={(next) => onChange({ quantity: next })} />
        </LabeledField>
        <LabeledField label={`Harga per ${unit}`}>
          <RupiahInput label={`Harga ${name}`} placeholder="0" value={price} onChange={(next) => onChange({ price: next })} />
        </LabeledField>
      </div>
      <p className="flex justify-between gap-3 text-[#6a7789]">
        Subtotal
        <span className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(lineTotal(line))}</span>
      </p>
    </div>
  )
}
