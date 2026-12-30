import TextField from '@mui/material/TextField'
import type { ReactNode } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import FieldLabel from '../global/FieldLabel'
import { dialogInputSx } from '../global/inputStyles'
import RupiahInput from '../global/RupiahInput'
import SegmentedChoice from '../global/SegmentedChoice'
import type { DeliveryForm } from './deliveryForm'

type TextName = 'address' | 'recipient_name' | 'sender_name' | 'courier' | 'driver_phone' | 'vehicle_no'
type TextProps = { name: TextName; label: string; placeholder: string; maxLength: number; isOptional?: boolean; isPhone?: boolean }

export function DeliveryTextField({ name, label, placeholder, maxLength, isOptional = false, isPhone = false }: TextProps) {
  const { register, formState: { errors } } = useFormContext<DeliveryForm>()
  return (
    <div className="flex w-full flex-col gap-2">
      <FieldLabel required={!isOptional}>{label}</FieldLabel>
      <TextField
        {...register(name, { validate: (value) => isOptional || Boolean(value.trim()) || `${label} wajib diisi` })}
        placeholder={placeholder}
        error={Boolean(errors[name])}
        helperText={errors[name]?.message}
        fullWidth
        sx={dialogInputSx}
        slotProps={{ htmlInput: { maxLength, 'aria-label': label, inputMode: isPhone ? 'tel' : undefined } }}
      />
    </div>
  )
}

type ChoiceProps<N extends 'carrier' | 'service' | 'shipping_paid_by'> = {
  name: N
  label: string
  options: { value: NonNullable<DeliveryForm[N]>; label: string }[]
  hint?: string
  message: string
}

/** Starts empty where there is nothing to assume, so the choice is always made on purpose */
export function DeliveryChoice<N extends 'carrier' | 'service' | 'shipping_paid_by'>({ name, label, options, hint, message }: ChoiceProps<N>) {
  const { control, setValue, clearErrors, formState: { errors } } = useFormContext<DeliveryForm>()
  return (
    <div className="flex w-full flex-col gap-2">
      <FieldLabel required>{label}</FieldLabel>
      <Controller
        name={name as 'service'}
        control={control}
        rules={{ validate: (value) => value !== null || message }}
        render={({ field }) => (
          <SegmentedChoice
            label={label}
            options={options as { value: string; label: string }[]}
            value={field.value}
            onChange={(value) => {
              setValue(name as 'service', value as DeliveryForm['service'])
              clearErrors(name)
            }}
          />
        )}
      />
      <FieldMessage message={errors[name]?.message} hint={hint} />
    </div>
  )
}

export function ShippingCostField() {
  const { control, formState: { errors } } = useFormContext<DeliveryForm>()
  return (
    <div className="flex w-full flex-col gap-2">
      <FieldLabel required>Ongkir</FieldLabel>
      <Controller
        name="shipping_cost"
        control={control}
        rules={{ validate: (value) => Boolean(value) || 'Ongkir wajib diisi' }}
        render={({ field }) => <RupiahInput label="Ongkir" placeholder="0" value={field.value} onChange={field.onChange} hasError={Boolean(errors.shipping_cost)} />}
      />
      <FieldMessage message={errors.shipping_cost?.message} hint="Masuk ke Pengeluaran saat DO selesai." />
    </div>
  )
}

function FieldMessage({ message, hint }: { message?: string; hint?: ReactNode }) {
  if (message) return <p role="alert" className="text-xs text-[#d32f2f]">{message}</p>
  return hint ? <p className="text-xs leading-[1.4] text-[#6a7789]">{hint}</p> : null
}
