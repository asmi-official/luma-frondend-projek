import TextField from '@mui/material/TextField'
import type { ReactNode } from 'react'
import { Controller, type Control } from 'react-hook-form'
import { formatShortMonthDate } from '../../utils/date'
import DateTimeInput from '../global/DateTimeInput'
import FieldLabel from '../global/FieldLabel'
import { dialogInputSx } from '../global/inputStyles'
import type { SocialAccountFormValues } from './socialAccountForm'

type TextInputProps = {
  control: Control<SocialAccountFormValues>
  name: 'access_token' | 'refresh_token' | 'account_name' | 'username'
  label: string
  placeholder: string
  /** Message when the field is left empty; the field is optional without it */
  requiredMessage?: string
  helperText?: string
  isSecret?: boolean
}

function TextInput({ control, name, label, placeholder, requiredMessage, helperText, isSecret = false }: TextInputProps) {
  return (
    <Controller
      control={control}
      name={name}
      rules={{ validate: (value) => !requiredMessage || value.trim() !== '' || requiredMessage }}
      render={({ field, fieldState }) => (
        <div className="flex w-full flex-col gap-2">
          <FieldLabel required={!!requiredMessage}>{label}</FieldLabel>
          <TextField
            {...field}
            {...(isSecret && { type: 'password', autoComplete: 'off' })}
            placeholder={placeholder}
            error={!!fieldState.error}
            helperText={fieldState.error?.message ?? helperText}
            sx={dialogInputSx}
            fullWidth
          />
        </div>
      )}
    />
  )
}

/** The name of an API account comes from the platform, so it is only typed in for manual accounts */
export function ManualAccountFields({ control }: { control: Control<SocialAccountFormValues> }) {
  return (
    <>
      <TextInput control={control} name="account_name" label="Nama Akun" placeholder="Mis. Luma Coffee" requiredMessage="Nama akun wajib diisi" />
      <TextInput control={control} name="username" label="Username (Opsional)" placeholder="Mis. lumacoffee" />
    </>
  )
}

type TokenFieldsProps = {
  control: Control<SocialAccountFormValues>
  /** An account that already posts through the API keeps its token when the field is left empty */
  isOptional: boolean
  platformName: string
  children?: ReactNode
}

/** For admins/developers who have a token from the platform's developer page */
export function TokenFields({ control, isOptional, platformName, children }: TokenFieldsProps) {
  return (
    <>
      <TextInput
        control={control}
        name="access_token"
        label="Access Token"
        placeholder={isOptional ? 'Kosongkan bila tidak diganti' : 'Tempel access token dari halaman developer'}
        requiredMessage={isOptional ? undefined : 'Access token wajib diisi untuk posting otomatis'}
        isSecret
      />
      <TextInput
        control={control}
        name="refresh_token"
        label="Refresh Token (Opsional)"
        placeholder={isOptional ? 'Kosongkan bila tidak diganti' : 'Isi bila platform memberikannya'}
        helperText="Mis. TikTok, supaya izinnya diperpanjang otomatis."
        isSecret
      />

      <Controller
        control={control}
        name="token_expires_at"
        render={({ field, fieldState }) => (
          <div className="flex w-full flex-col gap-2">
            <FieldLabel>Izin Berlaku s/d (Opsional)</FieldLabel>
            <DateTimeInput
              type="date"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              min={new Date().toLocaleDateString('en-CA')}
              placeholder="Bila diketahui dari halaman developer"
              formatValue={formatShortMonthDate}
              hasError={!!fieldState.error}
            />
            {fieldState.error && <p className="text-xs text-[#d32f2f]">{fieldState.error.message}</p>}
          </div>
        )}
      />

      <p className="w-full text-xs leading-[1.6] text-[#6a7789]">
        Token dicoba ke {platformName} sebelum disimpan, lalu nama dan foto akun diambil dari sana.
        Token disimpan terenkripsi dan tidak pernah ditampilkan lagi.
      </p>

      {children}
    </>
  )
}
