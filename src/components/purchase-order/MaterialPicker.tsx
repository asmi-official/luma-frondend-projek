import { useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { materialsOptions } from '../../api/purchaseOrder'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { dialogInputSx } from '../global/inputStyles'
import SearchableSelect from '../global/SearchableSelect'
import { NewMaterial } from './NewMaterial'
import { fromMaterial, hasMaterial, type OrderLine } from './purchaseOrderForm'

type MaterialPickerProps = {
  branchId: string
  /** Already picked, so not offered again */
  picked: OrderLine[]
  /** Offered first, e.g. what is bought in the same order */
  suggested?: OrderLine[]
  placeholder: string
  newLabel: string
  onAdd: (line: OrderLine) => void
  /** The picked ones, between the search and the button */
  children: ReactNode
}

/** Finds what the branch bought before, or describes a new material once */
export function MaterialPicker({ branchId, picked, suggested = [], placeholder, newLabel, onAdd, children }: MaterialPickerProps) {
  const [search, setSearch] = useState('')
  const [isAddingNew, setIsAddingNew] = useState(false)
  const keyword = useDebouncedValue(search.trim())
  const { data, isFetching } = useQuery({ ...materialsOptions({ company_id: branchId, search: keyword || undefined }), enabled: Boolean(branchId) })
  const matching = suggested.filter(({ name }) => name.toLowerCase().includes(search.trim().toLowerCase()))
  const known = (data ?? []).filter(({ name }) => !hasMaterial(suggested, name)).map(fromMaterial)
  const options = [...matching, ...known].filter(({ name }) => !hasMaterial(picked, name)).map((line) => ({ value: line.name, label: `${line.name} (${line.unit})`, line }))

  return (
    <>
      <SearchableSelect
        // A new key empties the field after each pick, ready for the next one
        key={picked.map(({ name }) => name).join()}
        value=""
        onChange={(_, option) => option && onAdd(option.line)}
        options={options}
        onSearchChange={setSearch}
        loading={isFetching}
        placeholder={placeholder}
        noOptionsText={`Tidak ada di daftar. Tekan ${newLabel} di bawah`}
        sx={dialogInputSx}
      />
      {children}
      <button
        type="button"
        onClick={() => setIsAddingNew(true)}
        className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#4e5bd6] text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
      >
        <Plus size={16} />
        {newLabel}
      </button>
      {isAddingNew && (
        <NewMaterial
          branchId={branchId}
          lines={[...picked, ...suggested]}
          onClose={() => setIsAddingNew(false)}
          onAdd={(line) => {
            onAdd(line)
            setIsAddingNew(false)
          }}
        />
      )}
    </>
  )
}
