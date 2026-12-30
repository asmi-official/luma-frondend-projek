import { useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { agreedPricesOptions, materialsOptions } from '../../api/purchaseOrder'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { formatRupiahWithPrefix } from '../../utils/currency'
import LabeledField from '../global/LabeledField'
import { dialogInputSx } from '../global/inputStyles'
import SearchableSelect from '../global/SearchableSelect'
import { findAgreed, withAgreedPrice } from './agreedPrice'
import { NewMaterial } from './NewMaterial'
import { OrderLineCard } from './OrderLineCard'
import { fromMaterial, hasMaterial, orderTotal, type OrderLine } from './purchaseOrderForm'

type OrderLinesFieldProps = {
  branchId: string
  /** Empty until it is picked */
  supplierId: string
  lines: OrderLine[]
  onChange: (lines: OrderLine[]) => void
  error?: string
}

/** What is ordered: picked from what the branch bought before, or described once as a new material */
export function OrderLinesField({ branchId, supplierId, lines, onChange, error }: OrderLinesFieldProps) {
  const [search, setSearch] = useState('')
  const [isAddingNew, setIsAddingNew] = useState(false)
  const keyword = useDebouncedValue(search.trim())
  const { data, isFetching } = useQuery({ ...materialsOptions({ company_id: branchId, search: keyword || undefined }), enabled: Boolean(branchId) })
  const options = (data ?? []).filter(({ name }) => !hasMaterial(lines, name)).map((material) => ({ value: material.name, label: `${material.name} (${material.unit})`, material }))

  const { data: agreedPrices = [] } = useQuery({ ...agreedPricesOptions({ company_id: branchId, supplier_id: supplierId }), enabled: Boolean(branchId && supplierId) })

  const add = (line: OrderLine) => onChange([...lines, line])
  const update = (changed: OrderLine) => onChange(lines.map((line) => (line.name === changed.name ? changed : line)))

  return (
    <LabeledField label="Barang" error={error}>
      <SearchableSelect
        // A new key empties the field after each pick, ready for the next one
        key={lines.map(({ name }) => name).join()}
        value=""
        onChange={(_, option) => option && add(withAgreedPrice(fromMaterial(option.material), agreedPrices))}
        options={options}
        onSearchChange={setSearch}
        loading={isFetching}
        placeholder="Cari bahan yang pernah dibeli..."
        noOptionsText="Tidak ada di daftar. Tekan Bahan Baru di bawah"
        sx={dialogInputSx}
      />
      {lines.map((line) => (
        <OrderLineCard key={line.name} line={line} agreed={findAgreed(agreedPrices, line)} onChange={update} onRemove={() => onChange(lines.filter(({ name }) => name !== line.name))} />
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
