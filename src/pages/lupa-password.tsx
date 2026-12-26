import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import CodeStep from '../components/auth/forgot-password/CodeStep'
import EmailStep from '../components/auth/forgot-password/EmailStep'
import NewPasswordStep from '../components/auth/forgot-password/NewPasswordStep'

type Step = 'email' | 'code' | 'password'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [resendAfter, setResendAfter] = useState(0)

  const heading = {
    email: { title: 'Lupa password', subtitle: 'Kami kirim kode OTP ke email Anda' },
    code: { title: 'Cek email Anda', subtitle: `Kode 6 angka sudah dikirim ke ${email}` },
    password: { title: 'Buat password baru', subtitle: 'Perangkat lain yang masih masuk akan diminta login lagi' },
  }[step]

  return (
    <AuthLayout
      eyebrow="Untuk Pebisnis Modern"
      title="Bisnis lebih cerdas, keputusan lebih tepat."
      description="Pantau performa, dapatkan insight dari AI, dan kendalikan seluruh bisnis Anda dalam satu platform."
      formTitle={heading.title}
      formSubtitle={heading.subtitle}
    >
      <div className="flex flex-col gap-4">
        {step === 'email' && (
          <EmailStep
            defaultEmail={email}
            onSent={(sentTo, wait) => {
              setEmail(sentTo)
              setResendAfter(wait)
              setStep('code')
            }}
          />
        )}
        {step === 'code' && (
          <CodeStep
            email={email}
            resendAfter={resendAfter}
            onVerified={(verified) => {
              setCode(verified)
              setStep('password')
            }}
            onChangeEmail={() => setStep('email')}
          />
        )}
        {step === 'password' && (
          <NewPasswordStep
            email={email}
            code={code}
            onDone={() => navigate('/login', { replace: true, state: { passwordChanged: true } })}
            onRestart={() => setStep('email')}
          />
        )}
        <p className="text-center text-sm text-[#7b8499]">
          Sudah ingat password?{' '}
          <Link to="/login" className="font-semibold text-[#4e5bd6] no-underline hover:underline">
            Masuk
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
