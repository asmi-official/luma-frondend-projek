import type { GatewayEnvironment } from '../../../api/paymentGateway'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import { MIDTRANS_MODES } from './midtransModes'

type Step = { title: string; description: string; action?: { label: string; href: string } }

const getSteps = (environment: GatewayEnvironment): Step[] => {
  const { label, dashboardUrl } = MIDTRANS_MODES[environment]
  return [
    {
      title: 'Login ke Midtrans',
      description: 'Masuk ke Midtrans Merchant Administration Portal menggunakan akun Anda.',
      action: { label: `Buka Midtrans ${label}`, href: dashboardUrl },
    },
    {
      title: `Pastikan Environment ${label}`,
      description: `Pilih environment ${label} di dashboard Midtrans. Credential dari environment lain akan ditolak.`,
    },
    {
      title: 'Buka Access Keys',
      description: 'Buka Settings, lalu pilih Access Keys.',
    },
    {
      title: 'Salin credential',
      description: 'Salin Merchant ID, Client Key, dan Server Key ke form koneksi Luma.',
    },
    {
      title: 'Jaga Server Key',
      description: 'Server Key merupakan credential rahasia. Jangan membagikannya kepada pihak lain.',
    },
  ]
}

/** Where to find the keys of one mode in the Midtrans dashboard */
export default function MidtransTutorial({ environment }: { environment: GatewayEnvironment }) {
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <p className="w-full text-base font-semibold text-[#20242d]">
        Cara Mendapatkan Access Key Midtrans
      </p>

      <div className="flex w-full flex-col items-start gap-4">
        {getSteps(environment).map((step, index) => (
          <div key={step.title} className="flex w-full items-start gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#edeffb] text-xs font-semibold text-[#4e5bd6]">
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
              <p className="text-sm font-semibold text-[#20242d]">{step.title}</p>
              <p className="text-xs text-[#8f99a7]">{step.description}</p>
              {step.action && (
                <a
                  href={step.action.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-0.5 text-xs font-semibold text-[#4e5bd6]"
                >
                  {step.action.label}
                  <DynamicLucideIcon name="arrow-up-right" size={16} />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      <a
        href="https://docs.midtrans.com"
        target="_blank"
        rel="noreferrer"
        className="flex w-full items-center gap-2 rounded-xl bg-[#f7f8fc] px-4 py-2"
      >
        <span className="flex-1 text-xs font-semibold text-[#4e5bd6]">
          Pelajari selengkapnya di dokumentasi Midtrans
        </span>
        <DynamicLucideIcon name="arrow-up-right" size={16} className="text-[#4e5bd6]" />
      </a>
    </div>
  )
}
