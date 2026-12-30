import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { suppliersOptions, type Supplier } from '../../api/supplier'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import { dialogInputSx } from '../global/inputStyles'
import SearchableSelect from '../global/SearchableSelect'

/** More are found by searching */
const LIMIT = 20

type SupplierFieldProps = {
  branchId: string
  value: string
  onChange: (supplierId: string) => void
  error?: string
  /** The one that was saved before, which can be missing from the first results */
  initial?: { value: string; label: string } | null
}

/** The suppliers the branch still buys from, and who the order goes to */
export function SupplierField({ branchId, value, onChange, error, initial = null }: SupplierFieldProps) {
  const [search, setSearch] = useState('')
  const [picked, setPicked] = useState<Supplier | null>(null)
  const keyword = useDebouncedValue(search.trim())
  const { data, isFetching } = useQuery({
    ...suppliersOptions({ company_id: branchId, active: true, search: keyword || undefined, page: 1, limit: LIMIT }),
    enabled: Boolean(branchId),
  })
  const options = (data?.data ?? []).map((supplier) => ({ value: supplier.id, label: supplier.name, supplier: supplier as Supplier | null }))

  return (
    <LabeledField label="Supplier" error={error}>
      <SearchableSelect
        value={value}
        onChange={(id, option) => {
          setPicked(option?.supplier ?? null)
          onChange(id)
        }}
        options={options}
        fallbackOption={initial && { ...initial, supplier: null }}
        onSearchChange={setSearch}
        loading={isFetching}
        placeholder="Cari dan pilih supplier..."
        noOptionsText={keyword ? 'Supplier tidak ditemukan' : 'Belum ada supplier aktif di cabang ini. Tambahkan dulu di menu Supplier'}
        sx={dialogInputSx}
      />
      {value && picked && (
        <InfoNote>
          <b className="font-semibold">{picked.contact_name}</b>, {picked.phone}
          <br />
          {picked.address}
          <br />
          {picked.bank_name} {picked.bank_account_no} a.n. {picked.bank_account_name}
        </InfoNote>
      )}
    </LabeledField>
  )
}
