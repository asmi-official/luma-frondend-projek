import { useState } from 'react'
import { Controller, type Control } from 'react-hook-form'
import emptyPromoProducts from '../../../assets/empty-promo-products.png'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import PlusIcon from '../../../icon/PlusIcon'
import type { PromoFormValues } from '../../../pages/data-master/event-promo/types'
import { ProductInfo, SectionCard } from './PromoFormParts'
import PromoProductPickerDrawer from './PromoProductPickerDrawer'

/** The products the promo applies to, at least one */
export default function PromoProductsSection({ control, branchId }: { control: Control<PromoFormValues>; branchId: string | null }) {
  const [isPickerOpen, setIsPickerOpen] = useState(false)

  return (
    <Controller
      control={control}
      name="products"
      rules={{ validate: (value) => value.length > 0 || 'Pilih minimal 1 produk' }}
      render={({ field, fieldState }) => (
        <SectionCard
          title="Produk yang Dipromosikan"
          description="Pilih produk yang akan mendapatkan promo ini"
        >
          <p className="text-sm leading-[1.4] font-semibold text-[#4e5bd6]">{field.value.length} Produk</p>

          {field.value.length === 0 ? (
            <div className="flex w-full flex-col items-center justify-center gap-4 rounded-xl border border-[#ebedf1] bg-white py-6">
              <img src={emptyPromoProducts} alt="" className="aspect-[3/2] w-[220px] object-cover sm:w-[300px]" />
              <div className="flex flex-col items-center gap-2 leading-[1.4]">
                <p className="text-center text-base font-semibold text-[#20242d]">
                  Belum ada produk yang dipilih
                </p>
                <p className="px-4 text-center text-xs text-[#6a7789]">
                  Tambahkan produk untuk mendapatkan promo ini
                </p>
              </div>
            </div>
          ) : (
            <div className="flex w-full flex-col overflow-hidden rounded-xl border border-[#ebedf1] bg-white">
              {field.value.map((product, index) => (
                <div
                  key={product.id}
                  className={`flex w-full items-center gap-3 px-4 py-3 ${index % 2 === 1 ? 'bg-[#fafafb]' : 'bg-white'}`}
                >
                  <ProductInfo product={product} />
                  <button
                    type="button"
                    onClick={() => field.onChange(field.value.filter((item) => item.id !== product.id))}
                    className="flex size-6 items-center justify-center rounded-md text-[#8f99a7] hover:bg-[#f0f1f5]"
                  >
                    <DynamicLucideIcon name="x" size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {fieldState.error && <p className="text-xs text-[#d32f2f]">{fieldState.error.message}</p>}

          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            className="flex h-9 w-fit items-center justify-center gap-1 rounded-lg border border-[#4e5bd6] bg-[#fdfeff] px-4 py-2 hover:bg-[#f7f8fc]"
          >
            <PlusIcon size={18} className="text-[#4e5bd6]" />
            <span className="text-sm leading-[1.4] font-semibold whitespace-nowrap text-[#4e5bd6]">
              Tambah Produk
            </span>
          </button>

          <PromoProductPickerDrawer
            open={isPickerOpen}
            branchId={branchId}
            selected={field.value}
            onClose={() => setIsPickerOpen(false)}
            onConfirm={(selected) => {
              field.onChange(selected)
              setIsPickerOpen(false)
            }}
          />
        </SectionCard>
      )}
    />
  )
}
