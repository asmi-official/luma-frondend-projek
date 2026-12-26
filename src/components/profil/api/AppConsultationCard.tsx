import { useProfile } from '../../../api/auth'
import { useActiveBranch } from '../../../hooks/useActiveBranch'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import { consultationUrl } from '../../../lib/consultation'
import { FormSection } from '../../global/FormSection'

const EXAMPLES = ['Toko online atau aplikasi pesan antar', 'Sambungan ke sistem yang sudah dipakai', 'Fitur khusus sesuai cara kerja bisnismu']

/** For Owners without their own developer: the Luma team can build the app for them */
export default function AppConsultationCard() {
  const { data } = useProfile()
  const { branches, activeBranch } = useActiveBranch()
  const business = activeBranch ?? branches.find((branch) => !branch.company_cabang)

  return (
    <FormSection
      title="Butuh Aplikasi Khusus?"
      description="Belum punya developer? Tim Luma bisa membuatkan aplikasi yang terhubung ke data bisnismu."
      className="border border-[#eef0f4] sm:p-6"
      contentClassName="mt-4 flex flex-col gap-4"
    >
      <ul className="flex flex-col gap-2.5">
        {EXAMPLES.map((example) => (
          <li key={example} className="flex items-start gap-2 text-[13px] leading-[1.5] text-[#20242d]">
            <DynamicLucideIcon name="check" size={16} className="mt-0.5 shrink-0 text-[#149042]" />
            {example}
          </li>
        ))}
      </ul>
      <a
        href={consultationUrl(data?.data.full_name, business?.company_name)}
        target="_blank"
        rel="noreferrer"
        className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#127a39] px-4 text-sm font-semibold text-[#fdfeff] hover:bg-[#0f682f] sm:w-auto sm:self-start xl:w-full"
      >
        <DynamicLucideIcon name="message-circle" size={16} />
        Konsultasi via WhatsApp
      </a>
    </FormSection>
  )
}
