import { useState } from 'react'
import type { ShopProduct } from '../../api/shop'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import FieldLabel from '../global/FieldLabel'
import SearchableSelect from '../global/SearchableSelect'
import { dialogInputSx } from '../global/inputStyles'
import QuantityInput from '../toko/QuantityInput'
import type { CartLine } from '../toko/cart'

type SalesOrderItemsFieldProps = {
  /** Every product the branch sells in bulk */
  products: ShopProduct[]
  isLoading: boolean
  lines: CartLine[]
  total: number
  /** Zero takes the product out */
  onChange: (product: ShopProduct, quantity: number) => void
  error?: string
}

/** Picks products one by one; each starts at its minimum order */
export function SalesOrderItemsField({ products, isLoading, lines, total, onChange, error }: SalesOrderItemsFieldProps) {
  const [search, setSearch] = useState('')
  const keyword = search.trim().toLowerCase()
  const options = products
    .filter(({ id, name }) => !lines.some(({ product }) => product.id === id) && name.toLowerCase().includes(keyword))
    .map((product) => ({ value: product.id, label: product.name, product }))

  return (
    <div className="flex w-full flex-col gap-2">
      <FieldLabel required>Produk</FieldLabel>
      <SearchableSelect
        // A new key empties the field after each pick, ready for the next product
        key={lines.length}
        value=""
        onChange={(_, option) => option && onChange(option.product, option.product.min_order)}
        options={options}
        onSearchChange={setSearch}
        loading={isLoading}
        placeholder={lines.length > 0 ? 'Tambah produk lain...' : 'Cari dan pilih produk...'}
        noOptionsText={products.length === 0 ? 'Belum ada produk dengan harga partai di cabang ini' : 'Tidak ada produk lain'}
        error={error}
        sx={dialogInputSx}
      />
      {lines.length > 0 && (
        <div className="flex flex-col rounded-xl border border-[#ebedf1]">
          {lines.map(({ product, quantity }) => (
            <OrderLine key={product.id} product={product} quantity={quantity} onChange={(next) => onChange(product, next)} />
          ))}
          <p className="flex items-center justify-between gap-3 bg-[#fafafb] px-4 py-3 text-sm font-semibold text-[#20242d]">
            Total
            <span className="text-base text-[#4e5bd6]">{formatRupiahWithPrefix(total)}</span>
          </p>
        </div>
      )}
    </div>
  )
}

function OrderLine({ product, quantity, onChange }: { product: ShopProduct; quantity: number; onChange: (quantity: number) => void }) {
  return (
    <div className="flex flex-col gap-2.5 border-b border-[#ebedf1] px-4 py-3">
      <div className="flex items-start justify-between gap-3 text-sm leading-[1.4]">
        <div className="min-w-0">
          <p className="font-semibold break-words text-[#20242d]">{product.name}</p>
          <p className="text-xs text-[#6a7789]">
            {formatRupiahWithPrefix(product.price)} per {product.unit}, minimal {formatNumber(product.min_order)}
          </p>
        </div>
        <p className="shrink-0 font-semibold text-[#20242d]">{formatRupiahWithPrefix(product.price * quantity)}</p>
      </div>
      <QuantityInput productName={product.name} minOrder={product.min_order} quantity={quantity} onChange={onChange} className="w-full sm:w-[200px]" />
    </div>
  )
}
