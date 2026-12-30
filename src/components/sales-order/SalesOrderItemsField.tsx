import { useState } from 'react'
import type { ShopProduct } from '../../api/shop'
import { formatRupiahWithPrefix } from '../../utils/currency'
import FieldLabel from '../global/FieldLabel'
import SearchableSelect from '../global/SearchableSelect'
import { dialogInputSx } from '../global/inputStyles'
import { minAmount, type CartLine, type OrderAmount } from '../toko/cart'
import ProductAmount, { describeOffer } from '../toko/ProductAmount'

type SalesOrderItemsFieldProps = {
  /** Every product the branch sells in bulk */
  products: ShopProduct[]
  isLoading: boolean
  lines: CartLine[]
  total: number
  /** Nothing takes the product out */
  onChange: (product: ShopProduct, amount: OrderAmount) => void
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
        onChange={(_, option) => option && onChange(option.product, minAmount(option.product))}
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
          {lines.map((line) => (
            <OrderLine key={line.product.id} line={line} onChange={(next) => onChange(line.product, next)} />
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

function OrderLine({ line: { product, amount, total }, onChange }: { line: CartLine; onChange: (amount: OrderAmount) => void }) {
  return (
    <div className="flex flex-col gap-2.5 border-b border-[#ebedf1] px-4 py-3">
      <div className="flex items-start justify-between gap-3 text-sm leading-[1.4]">
        <div className="min-w-0">
          <p className="font-semibold break-words text-[#20242d]">{product.name}</p>
          <p className="text-xs text-[#6a7789]">{describeOffer(product)}</p>
        </div>
        <p className="shrink-0 font-semibold text-[#20242d]">{formatRupiahWithPrefix(total)}</p>
      </div>
      <ProductAmount product={product} amount={amount} onChange={onChange} className="w-full sm:w-[200px]" />
    </div>
  )
}
