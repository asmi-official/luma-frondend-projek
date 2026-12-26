import TextField from '@mui/material/TextField'
import type { ReactNode } from 'react'
import { Controller, type Control, type RegisterOptions } from 'react-hook-form'
import { formatLongDate } from '../../../pages/data-master/event-promo/format'
import type { PromoFormValues, PromoProduct } from '../../../pages/data-master/event-promo/types'
import { formatRupiahWithPrefix } from '../../../utils/currency'
import DateTimeInput from '../../global/DateTimeInput'
import FieldLabel from '../../global/FieldLabel'
import ProductThumbnail from '../../global/ProductThumbnail'
import { promoInputSx } from './promoInputStyles'

type SectionCardProps = {
  title: string
  description?: string
  children: ReactNode
}

export function SectionCard({ title, description, children }: SectionCardProps) {
  return (
    <div className="flex w-full flex-col gap-4 rounded-2xl border border-[#e7e9ed] bg-white p-4 sm:p-6">
      {description ? (
        <div className="flex w-full flex-col gap-1">
          <p className="text-lg leading-[1.4] font-semibold text-[#20242d]">{title}</p>
          <p className="text-sm leading-[1.4] text-[#8f99a7]">{description}</p>
        </div>
      ) : (
        <p className="text-lg leading-[1.4] font-semibold text-[#20242d]">{title}</p>
      )}
      {children}
    </div>
  )
}

type TextFieldKey = 'name' | 'description' | 'startDate' | 'endDate' | 'startTime' | 'endTime'

type FormFieldProps = {
  control: Control<PromoFormValues>
  name: TextFieldKey
  label: string
  placeholder?: string
  type?: 'text' | 'date' | 'time'
  /** Earliest selectable value for date/time fields */
  min?: string
  required?: boolean
  multiline?: boolean
  rules?: RegisterOptions<PromoFormValues, TextFieldKey>
}

export function FormField({
  control,
  name,
  label,
  placeholder,
  type = 'text',
  min,
  required = false,
  multiline = false,
  rules,
}: FormFieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <div className="flex w-full min-w-0 flex-col gap-2">
          <FieldLabel required={required}>{label}</FieldLabel>
          {type === 'text' ? (
            <TextField
              {...field}
              placeholder={placeholder}
              fullWidth
              multiline={multiline}
              rows={multiline ? 4 : undefined}
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
              sx={{
                ...promoInputSx,
                ...(multiline && { '& .MuiOutlinedInput-input': { padding: 0, lineHeight: '18px' } }),
              }}
            />
          ) : (
            <>
              <DateTimeInput
                type={type}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder={placeholder}
                min={min}
                hasError={!!fieldState.error}
                formatValue={type === 'date' ? formatLongDate : undefined}
              />
              {fieldState.error && <p className="text-xs text-[#d32f2f]">{fieldState.error.message}</p>}
            </>
          )}
        </div>
      )}
    />
  )
}

export function ProductInfo({ product }: { product: PromoProduct }) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <ProductThumbnail src={product.photoUrl} />
      <div className="flex min-w-0 flex-col gap-0.5 leading-[1.4]">
        <p className="text-sm font-semibold text-[#20242d]">{product.name}</p>
        <p className="flex items-center gap-[5px] text-xs whitespace-nowrap text-[#8f99a7]">
          {product.category}
          <span className="size-[5px] shrink-0 rounded-full bg-[#d0d5dc]" />
          {formatRupiahWithPrefix(product.price)}
        </p>
      </div>
    </div>
  )
}
