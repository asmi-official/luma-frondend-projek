import { useQuery } from '@tanstack/react-query'
import { useFormState, useWatch, type Control } from 'react-hook-form'
import { productRecipeOptions } from '../../api/product'
import type { ProductFormValues } from '../../pages/product/types'
import MenuLink from '../global/MenuLink'
import { FormField } from './ProductFormFields'

/** Typing a stock takes no materials, so for a product made from them it is only a correction, with its reason */
export default function StockReasonField({ control, productId }: { control: Control<ProductFormValues>; productId: string }) {
  const stock = useWatch({ control, name: 'stock' })
  const { defaultValues } = useFormState({ control })
  const isChanged = Number(stock) !== defaultValues?.stock
  const { data: recipe } = useQuery({ ...productRecipeOptions(productId), enabled: isChanged })
  if (!isChanged || !recipe?.materials.length) return null

  return (
    <>
      <p className="w-full rounded-lg border border-[#f1d8c5] bg-[#fff4e8] px-3 py-2.5 text-[13px] leading-[1.5] text-[#8a5a3c]">
        Hasil produksi dicatat di <MenuLink menu="Produksi" />, supaya bahannya ikut terpotong. Ubah di sini hanya kalau jumlahnya salah.
      </p>
      <FormField
        control={control}
        name="stock_reason"
        label="Alasan Koreksi Stok"
        placeholder="Contoh: 3 botol pecah di rak"
        required
        rules={{ validate: (value) => Boolean(String(value).trim()) || 'Alasan koreksi stok wajib diisi' }}
      />
    </>
  )
}
