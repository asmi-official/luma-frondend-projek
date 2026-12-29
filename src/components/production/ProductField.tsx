import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { productsOptions } from '../../api/product'
import { useActiveBranch } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import LabeledField from '../global/LabeledField'
import { dialogInputSx } from '../global/inputStyles'
import SearchableSelect from '../global/SearchableSelect'
import type { PickedProduct } from './CreateProduction'

type ProductFieldProps = { value: PickedProduct | null; onChange: (product: PickedProduct | null) => void }

const toOption = (product: PickedProduct, branchName?: string) => ({ value: product.id, label: branchName ? `${product.name}, ${branchName}` : product.name, product })

/** The active products that are produced before they are sold; those made to order never are */
export function ProductField({ value, onChange }: ProductFieldProps) {
  const { branches, branchId } = useActiveBranch()
  const [search, setSearch] = useState('')
  const keyword = useDebouncedValue(search.trim())
  const { data, isFetching } = useQuery(
    productsOptions({
      search: keyword || undefined,
      filter: [
        { key: 'active', operator: 'equal', value: true },
        { key: 'made_to_order', operator: 'equal', value: false },
        ...(branchId ? [{ key: 'company_id' as const, operator: 'equal' as const, value: branchId }] : []),
      ],
      sort: 'name',
      order: 'asc',
      limit: 20,
    }),
  )
  // Two branches can have a product of the same name
  const branchOf = (company_id: string | null) => (branchId || branches.length < 2 ? undefined : branches.find(({ id }) => id === company_id)?.company_name)
  const options = (data?.data ?? []).map((product) => toOption(product, branchOf(product.company_id)))

  return (
    <LabeledField label="Produk">
      <SearchableSelect
        value={value?.id ?? ''}
        onChange={(_, option) => onChange(option?.product ?? null)}
        options={options}
        // The product of a Sales Order can be inactive by now, so it is not in the list
        fallbackOption={value && toOption(value)}
        onSearchChange={setSearch}
        loading={isFetching}
        placeholder="Cari dan pilih produk..."
        noOptionsText="Tidak ada produk yang diproduksi dulu"
        sx={dialogInputSx}
      />
    </LabeledField>
  )
}
