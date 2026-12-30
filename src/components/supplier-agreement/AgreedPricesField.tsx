import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { agreementMaterialsOptions } from '../../api/supplierAgreement'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { AddButton } from '../claim/AddButton'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import SearchableSelect from '../global/SearchableSelect'
import { hasMaterial } from '../purchase-order/purchaseOrderForm'
import { AgreedPriceCard } from './AgreedPriceCard'
import { fromMaterial, type PriceLine } from './agreementForm'
import { NewPriceLine } from './NewPriceLine'

type AgreedPricesFieldProps = { branchId: string; lines: PriceLine[]; onChange: (lines: PriceLine[]) => void; error?: string }

/** What each product costs: picked from what the branch bought before, or named once */
export function AgreedPricesField({ branchId, lines, onChange, error }: AgreedPricesFieldProps) {
  const [search, setSearch] = useState('')
  const [isAddingNew, setIsAddingNew] = useState(false)
  const keyword = useDebouncedValue(search.trim())
  const { data, isFetching } = useQuery(agreementMaterialsOptions({ company_id: branchId, search: keyword || undefined }))
  const options = (data ?? []).filter(({ name }) => !hasMaterial(lines, name)).map((material) => ({ value: material.name, label: `${material.name} (${material.unit})`, material }))

  return (
    <LabeledField label="Barang dan harganya" error={error}>
      {lines.map((line) => (
        <AgreedPriceCard key={line.name} line={line} onChange={(next) => onChange(lines.map((row) => (row.name === line.name ? next : row)))} onRemove={() => onChange(lines.filter(({ name }) => name !== line.name))} />
      ))}
      <SearchableSelect
        // A new key empties the field after each pick, ready for the next one
        key={lines.map(({ name }) => name).join()}
        value=""
        onChange={(_, option) => option && onChange([...lines, fromMaterial(option.material)])}
        options={options}
        onSearchChange={setSearch}
        loading={isFetching}
        placeholder="Tambah barang yang pernah dibeli..."
        noOptionsText="Tidak ada di daftar. Tekan Barang Baru di bawah"
        sx={dialogInputSx}
      />
      <AddButton label="Barang Baru" onClick={() => setIsAddingNew(true)} />
      {isAddingNew && (
        <NewPriceLine
          isTaken={(name) => hasMaterial(lines, name)}
          onClose={() => setIsAddingNew(false)}
          onAdd={(line) => {
            onChange([...lines, line])
            setIsAddingNew(false)
          }}
        />
      )}
    </LabeledField>
  )
}
