import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { Controller, useFormState, useWatch, type Control } from 'react-hook-form'
import type { PromoFormValues } from '../../../pages/data-master/event-promo/types'
import { formatRupiah, parseRupiah } from '../../../utils/currency'
import { ProductInfo } from './PromoFormParts'
import { promoInputSx } from './promoInputStyles'

/** One price field per chosen product, for a special price promo */
export default function PromoSpecialPriceList({ control }: { control: Control<PromoFormValues> }) {
  const products = useWatch({ control, name: 'products' })
  const { errors } = useFormState({ control, name: 'specialPrices' })

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex w-full flex-col gap-2 leading-[1.4]">
        <p className="text-xs font-medium text-[#20242d]">Harga Spesial</p>
        <p className="text-sm text-[#8f99a7]">Tentukan harga khusus untuk setiap produk yang dipilih.</p>
      </div>

      {products.length === 0 ? (
        <p className="w-full rounded-xl border border-dashed border-[#ebedf1] py-6 text-center text-sm text-[#8f99a7]">
          Pilih produk terlebih dahulu untuk menentukan harga spesial
        </p>
      ) : (
        <div className="flex w-full flex-col overflow-hidden rounded-xl border border-[#ebedf1] bg-white">
          {products.map((product, index) => (
            <div
              key={product.id}
              className={`flex w-full flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${index % 2 === 1 ? 'bg-[#fafafb]' : 'bg-white'}`}
            >
              <ProductInfo product={product} />

              <Controller
                control={control}
                name={`specialPrices.${product.id}`}
                rules={{
                  validate: (value, formValues) =>
                    formValues.discountType !== 'special_price' || (value ?? 0) > 0 || 'Harga spesial wajib diisi',
                }}
                render={({ field, fieldState }) => (
                  <TextField
                    value={formatRupiah(field.value ?? 0)}
                    onChange={(e) => field.onChange(parseRupiah(e.target.value))}
                    onBlur={field.onBlur}
                    placeholder="0"
                    error={!!fieldState.error}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start" sx={{ color: '#4d5057' }}>
                            Rp
                          </InputAdornment>
                        ),
                      },
                    }}
                    sx={{ ...promoInputSx, width: { xs: '100%', sm: '116px' }, flexShrink: 0 }}
                  />
                )}
              />
            </div>
          ))}
        </div>
      )}

      {errors.specialPrices && (
        <p className="text-xs text-[#d32f2f]">Harga spesial semua produk wajib diisi</p>
      )}
    </div>
  )
}
