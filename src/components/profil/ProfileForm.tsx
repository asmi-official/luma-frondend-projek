import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { useState, type ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useUpdateProfile, type ProfileResponse } from '../../api/auth'
import { applyFieldErrors } from '../../lib/apiError'
import { FormErrorMessage } from '../global/FormDrawer'
import { FormField, FormSection } from '../global/FormSection'
import { textFieldSx } from '../global/inputStyles'
import AccountCard from './AccountCard'
import ProfileHeader from './ProfileHeader'

type ProfileFormValues = {
  full_name: string
  phone: string
  photo: File | null
}

type ProfileFormProps = {
  profile: ProfileResponse['data']
  onSaved: () => void
  onLogout: () => void
  /** Cards that fill the page around the form: below Data Diri, and below Akun */
  main?: ReactNode
  aside?: ReactNode
}

export default function ProfileForm({ profile, onSaved, onLogout, main, aside }: ProfileFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const updateProfile = useUpdateProfile()
  const { control, handleSubmit, reset, setError, formState } = useForm<ProfileFormValues>({
    defaultValues: { full_name: profile.full_name, phone: profile.phone, photo: null },
  })

  const onSubmit = (values: ProfileFormValues) => {
    setFormError(null)
    const payload = { ...values, full_name: values.full_name.trim(), phone: values.phone.trim() }
    updateProfile.mutate(payload, {
      onSuccess: () => {
        reset({ ...payload, photo: null })
        onSaved()
      },
      onError: (error) =>
        setFormError(
          applyFieldErrors(error, (field, message) => {
            if (field !== 'full_name' && field !== 'phone') return false
            setError(field, { message })
            return true
          }),
        ),
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <Controller
        control={control}
        name="photo"
        render={({ field }) => <ProfileHeader profile={profile} photo={field.value} onPhotoChange={field.onChange} />}
      />

      {/* two independent columns on desktop, so a short card leaves no gap; one column in the given order below that */}
      <div className="flex flex-col gap-5 xl:grid xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
        <div className="contents xl:flex xl:flex-col xl:gap-5">
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormSection
              title="Data Diri"
              description="Perbarui nama dan nomor HP Anda."
              className="border border-[#eef0f4] sm:p-6"
              contentClassName="mt-5 flex flex-col gap-5"
            >
              <FormErrorMessage message={formError} />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormField label="Nama Lengkap" required>
                  <Controller
                    control={control}
                    name="full_name"
                    rules={{ validate: (value) => value.trim().length >= 2 || 'Nama lengkap minimal 2 karakter' }}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        size="small"
                        sx={textFieldSx}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                        slotProps={{ htmlInput: { 'aria-label': 'Nama Lengkap', maxLength: 100 } }}
                      />
                    )}
                  />
                </FormField>
                <FormField label="Nomor HP" required>
                  <Controller
                    control={control}
                    name="phone"
                    rules={{ validate: (value) => /^\d{10,15}$/.test(value.trim()) || 'Nomor HP harus 10-15 digit angka' }}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        size="small"
                        sx={textFieldSx}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                        slotProps={{ htmlInput: { 'aria-label': 'Nomor HP', inputMode: 'numeric', maxLength: 15 } }}
                      />
                    )}
                  />
                </FormField>
              </div>

              <Button
                type="submit"
                variant="contained"
                disabled={!formState.isDirty || updateProfile.isPending}
                sx={{
                  height: '40px',
                  alignSelf: { xs: 'stretch', sm: 'flex-end' },
                  bgcolor: '#4e5bd6',
                  color: '#fdfeff',
                  textTransform: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  boxShadow: 'none',
                  '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
                }}
              >
                {updateProfile.isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
            </FormSection>
          </form>
          {main && <div className="order-1">{main}</div>}
        </div>

        <div className="contents xl:flex xl:flex-col xl:gap-5">
          <AccountCard profile={profile} onLogout={onLogout} />
          {aside && <div className="order-2">{aside}</div>}
        </div>
      </div>
    </div>
  )
}
