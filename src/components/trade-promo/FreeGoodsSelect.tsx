import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useProducts } from '../../api/product'
import { promoMaterialsOptions, type FreeGoods } from '../../api/tradePromo'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { dialogInputSx } from '../global/inputStyles'
import SearchableSelect from '../global/SearchableSelect'
import { toFreeGoodsOptions } from './freeGoodsOptions'

/** Per group; more are found by searching */
const LIMIT = 10

type FreeGoodsSelectProps = { branchId: string; unitGuess: string; onChange: (goods: FreeGoods) => void }

/** Searches Inventory and Produk at once, and offers what was typed as goods without stock */
export function FreeGoodsSelect({ branchId, unitGuess, onChange }: FreeGoodsSelectProps) {
  const [search, setSearch] = useState('')
  const keyword = useDebouncedValue(search.trim())
  const materials = useQuery(promoMaterialsOptions(branchId, keyword))
  const products = useProducts({
    search: keyword || undefined,
    filter: [{ key: 'company_id', operator: 'equal', value: branchId }, { key: 'active', operator: 'equal', value: true }],
    sort: 'name',
    order: 'asc',
    limit: LIMIT,
  })
  return (
    <SearchableSelect
      value=""
      onChange={(_, option) => option && onChange(option.goods)}
      options={toFreeGoodsOptions(search.trim(), unitGuess, (materials.data ?? []).slice(0, LIMIT), products.data?.data ?? [])}
      groupBy={({ group }) => group}
      onSearchChange={setSearch}
      loading={materials.isFetching || products.isFetching}
      placeholder="Cari, atau ketik nama barangnya..."
      noOptionsText="Ketik nama barang gratisnya"
      sx={dialogInputSx}
    />
  )
}
