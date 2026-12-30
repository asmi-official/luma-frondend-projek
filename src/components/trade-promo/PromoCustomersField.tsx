import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { debtCustomersOptions } from '../../api/debt'
import type { PromoCustomer } from '../../api/tradePromo'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import SearchableSelect from '../global/SearchableSelect'
import SegmentedChoice from '../global/SegmentedChoice'
import { PickedChips } from './PickedChips'

/** More are found by searching */
const LIMIT = 20

type PromoCustomersFieldProps = { value: PromoCustomer[] | null; onChange: (customers: PromoCustomer[] | null) => void; error?: string }

/** Every customer, or only the picked ones, who are known by their WhatsApp number */
export function PromoCustomersField({ value, onChange, error }: PromoCustomersFieldProps) {
  const [search, setSearch] = useState('')
  const keyword = useDebouncedValue(search.trim())
  const { data, isFetching } = useQuery({ ...debtCustomersOptions({ search: keyword || undefined, page: 1, limit: LIMIT }), enabled: value !== null })
  const options = (data?.data ?? []).filter(({ phone }) => !value?.some((picked) => picked.phone === phone)).map(({ name, phone }) => ({ value: phone, label: `${name} (${phone})`, customer: { name, phone } }))

  return (
    <LabeledField label="Boleh untuk customer" error={error} hint={value ? 'Yang muncul di sini customer yang pernah memesan lewat Sales Order.' : undefined}>
      <SegmentedChoice
        label="Boleh untuk customer"
        options={[{ value: 'all', label: 'Semua customer' }, { value: 'picked', label: 'Customer tertentu' }]}
        value={value ? 'picked' : 'all'}
        onChange={(choice) => onChange(choice === 'all' ? null : (value ?? []))}
      />
      {value && (
        <>
          <PickedChips items={value.map(({ name, phone }) => ({ id: phone, name }))} onRemove={(phone) => onChange(value.filter((customer) => customer.phone !== phone))} />
          <SearchableSelect
            // A new key empties the field after each pick, ready for the next one
            key={value.length}
            value=""
            onChange={(_, option) => option && onChange([...value, option.customer])}
            options={options}
            onSearchChange={setSearch}
            loading={isFetching}
            placeholder="Cari nama atau nomor WhatsApp..."
            noOptionsText="Customer tidak ditemukan"
            sx={dialogInputSx}
          />
        </>
      )}
    </LabeledField>
  )
}
