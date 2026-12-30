import Switch from '@mui/material/Switch'
import { Controller, type Control, type UseFormSetValue } from 'react-hook-form'
import type { Selling } from '../../api/businessType'
import type { ProductFormValues } from '../../pages/product/types'
import ProductCategoryField from './ProductCategoryField'
import { FormField, SectionCard } from './ProductFormFields'
import ProductPhotoUpload from './ProductPhotoUpload'
import ProductPricingSections from './ProductPricingSections'

type ProductFormProps = {
  control: Control<ProductFormValues>
  setValue: UseFormSetValue<ProductFormValues>
  /** The product's branch: its category is one of that branch */
  branchId: string | null
  /** What the branch does decides which prices are asked */
  selling: Selling
  /** Left out while the product is new */
  productId?: string
  existingPhotoUrl?: string | null
}

const statusHint = ({ direct, supply }: Selling) => {
  if (!direct) return 'Produk bisa dipesan usaha lain setelah disimpan. Tidak tampil di Kasir dan menu QR.'
  if (supply) return 'Produk dijual di Kasir dan bisa dipesan usaha lain setelah disimpan.'
  return 'Produk akan langsung tersedia untuk dijual di Kasir setelah disimpan.'
}

export default function ProductForm({ control, setValue, branchId, selling, productId, existingPhotoUrl }: ProductFormProps) {
  return (
    <div className="flex w-full flex-col items-start gap-5 xl:flex-row">
      <div className="flex w-full min-w-0 flex-col gap-5 xl:flex-1">
        <SectionCard title="Informasi Dasar">
          <FormField
            control={control}
            name="name"
            label="Nama Produk"
            placeholder="Contoh: Kopi Americano"
            required
            rules={{ required: 'Nama produk wajib diisi' }}
          />

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:gap-3.5">
            <FormField
              control={control}
              name="sku"
              label="SKU"
              placeholder="SKU dibuat otomatis oleh sistem"
              disabled
            />
            <ProductCategoryField branchId={branchId} control={control} setValue={setValue} />
          </div>

          <FormField
            control={control}
            name="description"
            label="Deskripsi Produk"
            placeholder="Tuliskan deskripsi singkat mengenai produk ini agar pelanggan dan tim lebih mudah memahaminya..."
            required
            multiline
            rows={3}
            rules={{ required: 'Deskripsi produk wajib diisi' }}
          />
        </SectionCard>

        <ProductPricingSections control={control} selling={selling} productId={productId} />
      </div>

      <div className="flex w-full flex-col gap-5 md:flex-row xl:w-[340px] xl:shrink-0 xl:flex-col">
        <SectionCard title="Foto Produk">
          <ProductPhotoUpload control={control} existingPhotoUrl={existingPhotoUrl} />
        </SectionCard>

        <SectionCard title="Status Produk">
          <div className="flex w-full items-start justify-center gap-3">
            <div className="flex flex-1 flex-col gap-1">
              <p className="text-[13.5px] font-medium text-[#20242d]">Aktifkan Produk</p>
              <p className="text-xs leading-[1.4] text-[#8f99a7]">
                {statusHint(selling)}
              </p>
            </div>
            <Controller
              control={control}
              name="active"
              render={({ field }) => (
                <Switch
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              )}
            />
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
