import TextField from '@mui/material/TextField'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { debtCustomersOptions } from '../../api/debt'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import SearchableSelect from '../global/SearchableSelect'

/** More are found by searching */
const LIMIT = 20

export type ShareCustomer = { name: string; phone: string }

type ShareCustomerFieldProps = { customer: ShareCustomer; onChange: (customer: ShareCustomer) => void; errors: { customer_name?: string; customer_phone?: string } }

/** Someone who ordered before, or a new customer. The WhatsApp number is what the next Sales Order is matched by */
export function ShareCustomerField({ customer, onChange, errors }: ShareCustomerFieldProps) {
  const [search, setSearch] = useState('')
  const [isNew, setIsNew] = useState(false)
  const keyword = useDebouncedValue(search.trim())
  const { data, isFetching } = useQuery({ ...debtCustomersOptions({ search: keyword || undefined, page: 1, limit: LIMIT }), enabled: !isNew })
  const toggle = () => {
    setIsNew(!isNew)
    onChange({ name: '', phone: '' })
  }
  const switchLink = (label: string) => (
    <button type="button" onClick={toggle} className="self-start text-[13px] font-semibold text-[#4e5bd6]">{label}</button>
  )

  if (!isNew) {
    const options = (data?.data ?? []).map(({ name, phone }) => ({ value: phone, label: `${name} (${phone})`, customer: { name, phone } }))
    return (
      <LabeledField label="Customer" error={errors.customer_name ?? errors.customer_phone}>
        <SearchableSelect
          value={customer.phone}
          onChange={(_, option) => onChange(option?.customer ?? { name: '', phone: '' })}
          options={options}
          onSearchChange={setSearch}
          loading={isFetching}
          placeholder="Cari nama atau nomor WhatsApp..."
          noOptionsText="Customer tidak ditemukan. Tekan Customer baru di bawah"
          sx={dialogInputSx}
        />
        {switchLink('Customer baru')}
      </LabeledField>
    )
  }
  return (
    <>
      <LabeledField label="Nama Customer" error={errors.customer_name}>
        <TextField value={customer.name} onChange={({ target }) => onChange({ ...customer, name: target.value })} placeholder="Nama orang atau usahanya" fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 100, 'aria-label': 'Nama Customer' } }} />
      </LabeledField>
      <LabeledField label="Nomor WhatsApp" error={errors.customer_phone} hint="Bonusnya dikenali dari nomor ini saat SO-nya dibuat.">
        <TextField type="tel" value={customer.phone} onChange={({ target }) => onChange({ ...customer, phone: target.value })} placeholder="081234567890" fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 20, 'aria-label': 'Nomor WhatsApp' } }} />
      </LabeledField>
      {switchLink('Pilih yang pernah memesan')}
    </>
  )
}
