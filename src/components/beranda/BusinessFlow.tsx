import { useState } from 'react'
import FlowDocument from './FlowDocument'
import { FLOWS, type BusinessKind } from './flows'
import LogoStar from './LogoStar'

const KINDS: { value: BusinessKind; label: string }[] = [
  { value: 'both', label: 'Keduanya' },
  { value: 'direct', label: 'Jual langsung' },
  { value: 'bulk', label: 'Produksi & partai' },
]

/** Lets a visitor pick their kind of business and see which menus carry its work, from buying to getting paid */
export default function BusinessFlow() {
  const [kind, setKind] = useState<BusinessKind>('both')
  const { summary, steps } = FLOWS[kind]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
        <div role="radiogroup" aria-label="Cara usahamu berjualan" className="flex rounded-xl bg-[#343eb8] p-1 sm:self-start">
          {KINDS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={value === kind}
              onClick={() => setKind(value)}
              className={`min-h-11 flex-1 rounded-lg px-2.5 text-[13px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5 sm:text-sm ${
                value === kind ? 'bg-white text-[#343eb8]' : 'text-white hover:bg-white/10'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="text-[15px] leading-[1.5] text-[#dfe2fd]">{summary}</p>
      </div>

      <ol className="relative flex flex-col gap-3 lg:grid lg:grid-cols-5 lg:gap-5">
        <span aria-hidden className="absolute top-6 bottom-6 left-[9px] w-px bg-white/40 lg:inset-x-0 lg:top-[9px] lg:bottom-auto lg:h-px lg:w-auto" />
        {steps.map((step) => (
          <li key={step.menu} className="flex items-center gap-4 lg:flex-col lg:items-stretch">
            <LogoStar className="relative size-[19px] shrink-0 text-white" />
            <div className="min-w-0 flex-1">
              <FlowDocument step={step} isTall />
            </div>
          </li>
        ))}
      </ol>
      <p className="text-[13px] text-[#dfe2fd]">Angka di atas hanya contoh.</p>
    </div>
  )
}
