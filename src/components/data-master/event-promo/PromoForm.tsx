import type { Control, UseFormSetValue } from 'react-hook-form'
import type { PromoFormValues } from '../../../pages/data-master/event-promo/types'
import PromoDiscountSection from './PromoDiscountSection'
import { FormField, SectionCard } from './PromoFormParts'
import PromoPeriodSection from './PromoPeriodSection'
import PromoProductsSection from './PromoProductsSection'
import PromoSummarySection from './PromoSummarySection'

type PromoFormProps = {
  control: Control<PromoFormValues>
  setValue: UseFormSetValue<PromoFormValues>
  /** The promo's branch: it only covers products of that branch */
  branchId: string | null
  /** Start date the promo already has (when editing), which stays valid even if it is before today */
  originalStartDate?: string
}

export default function PromoForm({ control, setValue, branchId, originalStartDate }: PromoFormProps) {
  return (
    <div className="flex w-full flex-col gap-4">
      <SectionCard title="Informasi Promo">
        <FormField
          control={control}
          name="name"
          label="Nama Promo"
          placeholder="Masukkan nama promo (contoh : Weekend Hemat)"
          required
          rules={{ required: 'Nama promo wajib diisi' }}
        />
        <FormField
          control={control}
          name="description"
          label="Deskripsi"
          placeholder="Masukkan deskripsi promo..."
          multiline
        />
      </SectionCard>

      <PromoProductsSection control={control} branchId={branchId} />

      <PromoDiscountSection control={control} setValue={setValue} />

      <PromoPeriodSection control={control} originalStartDate={originalStartDate} />

      <PromoSummarySection control={control} />
    </div>
  )
}
