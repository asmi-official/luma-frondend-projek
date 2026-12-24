import { Check, TrendingUp } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import type { PeriodSelection } from '../../../utils/period'
import DrawerPanel from '../../global/DrawerPanel'
import { periodPhrase } from '../dashboardText'
import type { Opportunity } from '../opportunities'
import { Pill } from './dialogParts'

type OpportunityDrawerProps = {
  opportunity: Opportunity | null
  onClose: () => void
  period: PeriodSelection
}

/** Side panel explaining one "Peluang Bisnis" card: the findings, the steps to take and a button to act */
export function OpportunityDrawer({ opportunity, onClose, period }: OpportunityDrawerProps) {
  const navigate = useNavigate()
  const sections = opportunity
    ? [
        { title: opportunity.findingTitle, body: opportunity.findingBody },
        { title: opportunity.reasonTitle, body: opportunity.reason },
      ]
    : []

  return (
    <DrawerPanel
      open={Boolean(opportunity)}
      onClose={onClose}
      width={480}
      leading={
        opportunity && (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#edeffb] text-[#4e5bd6]">
            <DynamicLucideIcon name={opportunity.icon} size={20} />
          </span>
        )
      }
      title={<span className="text-lg leading-[27px]">{opportunity?.title}</span>}
      description={<span className="text-[13px] leading-[19px] text-[#8f99a7]">{opportunity && `${opportunity.fact} ${opportunity.suggestion}`}</span>}
      headerExtra={
        opportunity && (
          <div className="flex flex-wrap gap-1.5 pt-1.5">
            <Pill tone="green">
              <TrendingUp size={12} />
              {opportunity.evidence}
            </Pill>
          </div>
        )
      }
      footer={
        opportunity && (
          <button
            type="button"
            onClick={() => navigate(opportunity.actionTo)}
            className="h-10 w-full rounded-xl bg-[#4e5bd6] text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0]"
          >
            {opportunity.actionLabel}
          </button>
        )
      }
    >
      {opportunity && (
        <div className="flex flex-col gap-6 px-4 py-6 sm:px-7">
          {sections.map((section) => (
            <section key={section.title} className="flex flex-col gap-2">
              <h3 className="flex items-center gap-2 text-sm leading-[21px] font-semibold text-[#20242d]">
                <span className="size-[5px] rounded-full bg-[#4e5bd6]" />
                {section.title}
              </h3>
              <p className="pl-[13px] text-[13px] leading-[21px] text-[#6a7789]">{section.body}</p>
            </section>
          ))}

          <section className="flex flex-col gap-3.5 rounded-2xl border border-[#e8eafc] bg-[#f7f8fd] p-5">
            <h3 className="flex items-center gap-2 text-sm leading-[21px] font-semibold text-[#20242d]">
              <span className="flex size-[22px] items-center justify-center rounded-md bg-[#4e5bd6] text-white">
                <Check size={14} strokeWidth={3} />
              </span>
              Langkah Aksi
            </h3>
            <ol className="flex flex-col gap-2.5">
              {opportunity.steps.map((step, i) => (
                <li key={`${i}-${step}`} className="flex items-center gap-2 text-[13px] leading-5 text-[#20242d]">
                  <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[#edeffb] text-[10px] font-bold text-[#4e5bd6]">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </section>

          <p className="text-xs leading-[18px] text-[#8f99a7]">
            {opportunity.isAiWritten ? 'Saran ditulis Luma AI dan angkanya dihitung' : 'Dihitung'} dari transaksi lunas dalam {periodPhrase(period)}. Sesuaikan dengan kondisi usaha Anda sebelum menerapkan.
          </p>
        </div>
      )}
    </DrawerPanel>
  )
}
