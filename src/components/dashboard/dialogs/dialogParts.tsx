import { Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'

const PILL_TONES = {
  blue: 'bg-[#edeffb] text-[#4e5bd6]',
  amber: 'bg-[#fef3e2] text-[#b45309]',
  red: 'bg-[#fff0f1] text-[#a72131]',
  green: 'bg-[#edfaf3] text-[#19875a]',
}

/** Small rounded label, e.g. a category or a status */
export function Pill({ tone, children }: { tone: keyof typeof PILL_TONES; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] leading-[16.5px] font-medium whitespace-nowrap ${PILL_TONES[tone]}`}>
      {children}
    </span>
  )
}

/** Yellow note under AI-generated content */
export function AiNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-[#fdefc3] bg-[#fff8ec] p-3.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-[#fff0d7] text-[#fe9a00]">
        <Sparkles size={16} />
      </span>
      <div className="min-w-0 text-xs leading-[18px] text-[#8a6d00]">{children}</div>
    </div>
  )
}
