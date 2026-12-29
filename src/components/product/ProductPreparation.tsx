import { Controller, useWatch, type Control } from 'react-hook-form'
import type { ProductFormValues } from '../../pages/product/types'
import RadioCards from '../global/RadioCards'
import { FormField, RequiredMark } from './ProductFormFields'
import ProductRecipe from './ProductRecipe'
import StockReasonField from './StockReasonField'

const OPTIONS = [
  { value: 'stock' as const, title: 'Diproduksi dulu', description: 'Stok diisi atau lewat Produksi, lalu berkurang saat terjual. Contoh: parfum, roti.' },
  { value: 'order' as const, title: 'Dibuat saat dipesan', description: 'Tidak punya stok sendiri. Bahannya langsung berkurang saat terjual. Contoh: kopi, mie ayam.' },
]

type ProductPreparationProps = {
  control: Control<ProductFormValues>
  /** Left out while the product is new */
  productId?: string
}

/** How the product is made ready decides what a sale takes from: its own stock, or its materials */
export default function ProductPreparation({ control, productId }: ProductPreparationProps) {
  const [isMadeToOrder, unit] = useWatch({ control, name: ['made_to_order', 'unit'] })
  return (
    <>
      <div className="flex w-full flex-col gap-1.5">
        <p className="flex items-center gap-[3px] text-[13px] font-medium text-[#20242d]">
          Cara Menyiapkan
          <RequiredMark />
        </p>
        <Controller
          control={control}
          name="made_to_order"
          render={({ field }) => <RadioCards options={OPTIONS} value={field.value ? 'order' : 'stock'} onChange={(value) => field.onChange(value === 'order')} />}
        />
      </div>
      <div className="flex items-start gap-3.5">
        {!isMadeToOrder && (
          <FormField
            control={control}
            name="stock"
            label={productId ? 'Stok' : 'Stok Awal'}
            placeholder="0"
            type="number"
            required
            rules={{
              required: 'Stok wajib diisi',
              validate: (value) => (Number.isInteger(Number(value)) && Number(value) >= 0) || 'Stok harus bilangan bulat, minimal 0',
            }}
          />
        )}
        <FormField control={control} name="unit" label="Satuan" placeholder="pcs / porsi / gelas" required rules={{ required: 'Satuan wajib diisi' }} />
      </div>
      {!isMadeToOrder && productId && <StockReasonField control={control} productId={productId} />}
      {isMadeToOrder && <ProductRecipe productId={productId} unit={unit || 'produk'} />}
    </>
  )
}
