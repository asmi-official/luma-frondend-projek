import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { Controller, useWatch, type Control, type UseFormSetValue } from 'react-hook-form'
import RadioSelectedIcon from '../../../icon/RadioSelectedIcon'
import {
  PROMO_DISCOUNT_TYPE_DESCRIPTION,
  PROMO_DISCOUNT_TYPE_TITLE,
  type PromoDiscountType,
  type PromoFormValues,
} from '../../../pages/data-master/event-promo/types'
import { formatRupiah, parseRupiah } from '../../../utils/currency'
import FieldLabel from '../../global/FieldLabel'
import { SectionCard } from './PromoFormParts'
import { promoInputSx } from './promoInputStyles'
import PromoPreview from './PromoPreview'
import PromoSpecialPriceList from './PromoSpecialPriceList'

const DISCOUNT_TYPE_OPTIONS: { value: PromoDiscountType; title: string; description: string }[] = [
  {
    value: 'percentage',
    title: PROMO_DISCOUNT_TYPE_TITLE.percentage,
    description: PROMO_DISCOUNT_TYPE_DESCRIPTION.percentage,
  },
  {
    value: 'fixed',
    title: PROMO_DISCOUNT_TYPE_TITLE.fixed,
    description: PROMO_DISCOUNT_TYPE_DESCRIPTION.fixed,
  },
  {
    value: 'special_price',
    title: PROMO_DISCOUNT_TYPE_TITLE.special_price,
    description: PROMO_DISCOUNT_TYPE_DESCRIPTION.special_price,
  },
]

const DISCOUNT_FIELD_BY_TYPE: Record<PromoDiscountType, { label: string; placeholder: string }> = {
  percentage: { label: 'Diskon', placeholder: 'Masukkan presentase diskon (contoh : 20%)' },
  fixed: { label: 'Diskon', placeholder: 'Masukkan nominal diskon (contoh : 5.000)' },
  special_price: { label: 'Harga Spesial', placeholder: 'Masukkan harga spesial (contoh : 15.000)' },
}

function RadioIndicator({ checked }: { checked: boolean }) {
  return checked ? (
    <RadioSelectedIcon size={16} className="shrink-0" />
  ) : (
    <span className="size-4 shrink-0 rounded-full border border-[#cbced2] bg-white" />
  )
}

type PromoDiscountSectionProps = {
  control: Control<PromoFormValues>
  setValue: UseFormSetValue<PromoFormValues>
}

/** The kind of discount, its value, and a preview of the prices */
export default function PromoDiscountSection({ control, setValue }: PromoDiscountSectionProps) {
  const discountType = useWatch({ control, name: 'discountType' })
  const isPercentage = discountType === 'percentage'
  const isSpecialPrice = discountType === 'special_price'
  const { label, placeholder } = DISCOUNT_FIELD_BY_TYPE[discountType]

  return (
    <SectionCard
      title="Aturan Promo"
      description="Tentukan keuntungan promo yang akan diterapkan pada produk yang dipilih"
    >
      <div className="flex w-full flex-col gap-2">
        <FieldLabel required>Jenis Promo</FieldLabel>
        <Controller
          control={control}
          name="discountType"
          render={({ field }) => (
            <div role="radiogroup" className="flex w-full flex-col gap-3 md:flex-row md:items-start md:gap-4">
              {DISCOUNT_TYPE_OPTIONS.map((option) => {
                const isSelected = field.value === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => {
                      if (isSelected) return
                      field.onChange(option.value)
                      setValue('discountValue', 0)
                    }}
                    className={`flex w-full min-w-0 items-center gap-2 rounded-xl border p-4 text-left md:flex-1 ${
                      isSelected ? 'border-[#9aa3ff] bg-[#edeffb]' : 'border-[#eceef0] bg-[#fdfeff] hover:bg-[#f7f8fc]'
                    }`}
                  >
                    <RadioIndicator checked={isSelected} />
                    <span className="flex min-w-0 flex-col gap-0.5 leading-[1.4]">
                      <span className="text-sm font-semibold text-[#20242d]">{option.title}</span>
                      <span className="text-xs text-[#8f99a7]">{option.description}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        />
      </div>

      {isSpecialPrice ? (
        <PromoSpecialPriceList control={control} />
      ) : (
        <Controller
          control={control}
          name="discountValue"
          rules={{
            validate: (value, formValues) => {
              if (formValues.discountType === 'special_price') return true
              if (!value || value <= 0) return `${DISCOUNT_FIELD_BY_TYPE[formValues.discountType].label} wajib diisi`
              if (formValues.discountType === 'percentage' && value > 100) return 'Diskon maksimal 100%'
              return true
            },
          }}
          render={({ field, fieldState }) => (
            <div className="flex w-full flex-col gap-2">
              <FieldLabel required>{label}</FieldLabel>
              <TextField
                value={isPercentage ? (field.value ? String(field.value) : '') : formatRupiah(field.value)}
                onChange={(e) => field.onChange(parseRupiah(e.target.value))}
                onBlur={field.onBlur}
                placeholder={placeholder}
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                slotProps={{
                  input: isPercentage
                    ? { endAdornment: <InputAdornment position="end">%</InputAdornment> }
                    : { startAdornment: <InputAdornment position="start">Rp</InputAdornment> },
                }}
                sx={promoInputSx}
              />
            </div>
          )}
        />
      )}

      <PromoPreview control={control} />
    </SectionCard>
  )
}
