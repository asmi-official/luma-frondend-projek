import { useQueries } from '@tanstack/react-query'
import { useState } from 'react'
import { salesOrdersOptions, type SalesOrder } from '../../api/salesOrder'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import SearchableSelect from '../global/SearchableSelect'

/** Per group; more are found by searching */
const LIMIT = 10
const GROUPS = [
  { status: 'confirmed', label: 'Menunggu pembayaran' },
  { status: 'paid', label: 'Sedang dikerjakan' },
] as const

type ShareOrderFieldProps = { branchId: string; order: SalesOrder | null; onChange: (order: SalesOrder | null) => void; error?: string }

/** The orders that can still get something extra: accepted, and not sent completely */
export function ShareOrderField({ branchId, order, onChange, error }: ShareOrderFieldProps) {
  const [search, setSearch] = useState('')
  const keyword = useDebouncedValue(search.trim())
  const results = useQueries({ queries: GROUPS.map(({ status }) => salesOrdersOptions({ status, search: keyword || undefined, company_id: branchId, page: 1, limit: LIMIT })) })
  const options = GROUPS.flatMap(({ label }, i) =>
    (results[i].data?.data ?? []).map((found) => ({ value: found.id, label: `${found.so_no}, ${found.buyer_name}`, note: formatRupiahWithPrefix(Number(found.total)), group: label, order: found })),
  )
  return (
    <LabeledField label="Sales Order" error={error}>
      <SearchableSelect
        value={order?.id ?? ''}
        onChange={(_, option) => onChange(option?.order ?? null)}
        options={options}
        groupBy={({ group }) => group}
        onSearchChange={setSearch}
        loading={results.some(({ isFetching }) => isFetching)}
        placeholder="Cari nomor SO atau customer..."
        noOptionsText={keyword ? 'Tidak ada SO berjalan yang cocok' : 'Belum ada SO yang berjalan. Pilih Customer untuk menyimpan bonusnya'}
        sx={dialogInputSx}
      />
    </LabeledField>
  )
}
