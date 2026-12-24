import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { resetPassword } from '../../../api/passwordReset'
import { getApiErrorMessage } from '../../../lib/apiError'
import AuthSubmitButton from '../AuthSubmitButton'
import AuthTextField from '../AuthTextField'

type NewPasswordStepProps = {
  email: string
  code: string
  onDone: () => void
  onRestart: () => void
}

const keyIcon = <KeyOutlinedIcon sx={{ fontSize: 16, color: '#8f99a7' }} />

export default function NewPasswordStep({ email, code, onDone, onRestart }: NewPasswordStepProps) {
  const { control, handleSubmit } = useForm({ defaultValues: { password: '', confirmation: '' } })
  const reset = useMutation({ mutationFn: resetPassword, onSuccess: onDone })

  return (
    <form
      onSubmit={handleSubmit(({ password }) => reset.mutate({ email, code, password }))}
      className="flex flex-col gap-4"
    >
      <AuthTextField
        control={control}
        name="password"
        label="Password Baru"
        placeholder="Minimal 8 karakter"
        isPassword
        startIcon={keyIcon}
        rules={{ required: 'Password wajib diisi', minLength: { value: 8, message: 'Password minimal 8 karakter' } }}
      />
      <AuthTextField
        control={control}
        name="confirmation"
        label="Ulangi Password Baru"
        placeholder="Ketik sekali lagi"
        isPassword
        startIcon={keyIcon}
        rules={{
          required: 'Ulangi password baru',
          validate: (value, values) => value === values.password || 'Password tidak sama',
        }}
      />
      {reset.isError && (
        // The code can run out while the password is being typed
        <p role="alert" className="text-sm text-[#d1293d]">
          {getApiErrorMessage(reset.error)}.{' '}
          <button type="button" onClick={onRestart} className="font-semibold text-[#4e5bd6] hover:underline">
            Minta kode baru
          </button>
        </p>
      )}
      <AuthSubmitButton label="Simpan Password" isPending={reset.isPending} />
    </form>
  )
}
