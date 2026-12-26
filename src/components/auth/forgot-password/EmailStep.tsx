import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { requestResetCode } from '../../../api/passwordReset'
import { getApiErrorMessage } from '../../../lib/apiError'
import AuthSubmitButton from '../AuthSubmitButton'
import AuthTextField from '../AuthTextField'
import { emailRules } from '../authRules'

type EmailStepProps = {
  defaultEmail: string
  onSent: (email: string, resendAfter: number) => void
}

export default function EmailStep({ defaultEmail, onSent }: EmailStepProps) {
  const { control, handleSubmit, setError } = useForm({ defaultValues: { email: defaultEmail } })
  const request = useMutation({
    mutationFn: requestResetCode,
    onSuccess: ({ resend_after }, email) => onSent(email, resend_after),
    onError: (error) => setError('email', { type: 'server', message: getApiErrorMessage(error) }),
  })

  return (
    <form onSubmit={handleSubmit(({ email }) => request.mutate(email.trim()))} className="flex flex-col gap-4">
      <AuthTextField
        control={control}
        name="email"
        label="Email"
        placeholder="Email yang dipakai untuk masuk"
        type="email"
        startIcon={<EmailOutlinedIcon sx={{ fontSize: 16, color: '#8f99a7' }} />}
        rules={emailRules}
      />
      <AuthSubmitButton label="Kirim Kode" isPending={request.isPending} />
    </form>
  )
}
