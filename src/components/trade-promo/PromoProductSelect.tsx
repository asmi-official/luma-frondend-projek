import { useState } from 'react'
import { useProducts } from '../../api/product'
import type { PromoGoods } from '../../api/tradePromo'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { dialogInputSx } from '../global/inputStyles'
import SearchableSelect from '../global/SearchableSelect'

/** More are found by searching */
const LIMIT = 20

const toOption = (goods: PromoGoods) => ({ value: goods.id, label: goods.name, goods })

type PromoProductSelectProps = {
  branchId: string
  value: PromoGoods | null
  onChange: (goods: PromoGoods | null) => void
  /** Already picked, for a list that is added to */
  excludedIds?: string[]
  placeholder?: string
}

/** One product of the branch */
export function PromoProductSelect({ branchId, value, onChange, excludedIds = [], placeholder = 'Cari dan pilih barang...' }: PromoProductSelectProps) {
  const [search, setSearch] = useState('')
  const keyword = useDebouncedValue(search.trim())
  const { data, isFetching } = useProducts({
    search: keyword || undefined,
    filter: [{ key: 'company_id', operator: 'equal', value: branchId }, { key: 'active', operator: 'equal', value: true }],
    sort: 'name',
    order: 'asc',
    limit: LIMIT,
  })
  return (
    <SearchableSelect
      value={value?.id ?? ''}
      onChange={(_, option) => onChange(option?.goods ?? null)}
      options={(data?.data ?? []).filter(({ id }) => !excludedIds.includes(id)).map(({ id, name, unit }) => toOption({ id, name, unit }))}
      fallbackOption={value && toOption(value)}
      onSearchChange={setSearch}
      loading={isFetching}
      placeholder={placeholder}
      noOptionsText="Barang tidak ditemukan"
      sx={dialogInputSx}
    />
  )
}
