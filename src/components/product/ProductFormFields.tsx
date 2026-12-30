import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import type { ReactNode } from 'react'
import { Controller, type Control, type FieldValues, type Path, type RegisterOptions } from 'react-hook-form'
import type { ProductFormValues } from '../../pages/product/types'
import { formatRupiah, parseRupiah } from '../../utils/currency'

const inputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    fontSize: '14px',
    '& fieldset': { borderColor: '#e9e9ea' },
    '&:hover fieldset': { borderColor: '#c7c9ce' },
    '&.Mui-focused fieldset': { borderColor: '#4e5bd6' },
    '&.Mui-disabled fieldset': { borderColor: '#e5e8eb' },
  },
  '& .MuiOutlinedInput-input::placeholder': {
    color: '#8f99a7',
    opacity: 1,
  },
}

export function RequiredMark() {
  return <span className="text-[13px] font-semibold text-[#a72131]">*</span>
}

export function SectionCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-4 rounded-xl bg-white p-4 sm:p-5">
      <p className="text-[15px] font-semibold text-[#20242d]">{title}</p>
      {children}
    </div>
  )
}

type FormFieldProps<T extends FieldValues> = {
  control: Control<T>
  name: Path<T>
  label: string
  placeholder?: string
  type?: string
  required?: boolean
  disabled?: boolean
  multiline?: boolean
  rows?: number
  /** Shown after the value, e.g. its unit */
  suffix?: string
  help?: string
  rules?: RegisterOptions<T, Path<T>>
}

export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  type = 'text',
  required = false,
  disabled = false,
  multiline = false,
  rows,
  suffix,
  help,
  rules,
}: FormFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <div className="flex w-full flex-col gap-1.5">
          <label className="flex items-center gap-[3px] text-[13px] font-medium text-[#20242d]">
            {label}
            {required && <RequiredMark />}
          </label>
          <TextField
            {...field}
            type={type}
            placeholder={placeholder}
            fullWidth
            disabled={disabled}
            multiline={multiline}
            rows={rows}
            error={!!fieldState.error}
            helperText={fieldState.error?.message ?? help}
            slotProps={suffix ? { input: { endAdornment: <InputAdornment position="end">{suffix}</InputAdornment> } } : undefined}
            sx={{
              ...inputSx,
              ...(disabled && {
                '& .MuiOutlinedInput-root': {
                  ...inputSx['& .MuiOutlinedInput-root'],
                  backgroundColor: '#f6f7f8',
                },
              }),
            }}
          />
        </div>
      )}
    />
  )
}

type CurrencyName = 'cost_price' | 'extra_cost' | 'sell_price' | 'bulk_price' | 'pack_price'

type CurrencyFieldProps = {
  control: Control<ProductFormValues>
  name: CurrencyName
  label: string
  required?: boolean
  help?: string
  rules?: RegisterOptions<ProductFormValues, CurrencyName>
}

export function CurrencyField({ control, name, label, required = false, help, rules }: CurrencyFieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <div className="flex w-full flex-col gap-1.5">
          <label className="flex items-center gap-[3px] text-[13px] font-medium text-[#20242d]">
            {label}
            {required && <RequiredMark />}
          </label>
          <TextField
            value={formatRupiah(field.value)}
            onChange={(e) => field.onChange(parseRupiah(e.target.value))}
            onBlur={field.onBlur}
            placeholder="0"
            fullWidth
            error={!!fieldState.error}
            helperText={fieldState.error?.message ?? help}
            slotProps={{
              input: {
                startAdornment: <InputAdornment position="start">Rp</InputAdornment>,
              },
            }}
            sx={inputSx}
          />
        </div>
      )}
    />
  )
}
