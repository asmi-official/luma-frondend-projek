import { useState } from 'react'
import { useProducts } from '../../api/product'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import SearchableSelect, { type SearchableSelectOption } from '../global/SearchableSelect'
import { searchableSx } from './fieldStyles'

const PRODUCT_SEARCH_LIMIT = 20

/** Picks a product that uses the item */
export function ProductSelect({
  branchId,
  value,
  onChange,
  onBlur,
  error,
  initialOption,
  excludedIds,
}: {
  /** Only products of the branch the item is bought for */
  branchId: string
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  error?: string
  initialOption: SearchableSelectOption | null
  /** Products picked on the other lines: each product can use the item only once */
  excludedIds: string[]
}) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search.trim())
  const { data, isFetching } = useProducts({
    search: debouncedSearch || undefined,
    filter: branchId ? [{ key: 'company_id', operator: 'equal', value: branchId }] : [],
    sort: 'name',
    order: 'asc',
    limit: PRODUCT_SEARCH_LIMIT,
  })

  return (
    <SearchableSelect
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      options={(data?.data ?? [])
        .filter((product) => !excludedIds.includes(product.id))
        .map((product) => ({ value: product.id, label: product.name }))}
      fallbackOption={initialOption}
      placeholder="Cari produk"
      onSearchChange={setSearch}
      loading={isFetching}
      noOptionsText="Produk tidak ditemukan"
      error={error}
      sx={searchableSx}
    />
  )
}
