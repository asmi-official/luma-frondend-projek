import type { ReactNode } from 'react'

/** Colour sets used by status labels across the app */
const STATUS_PILL_TONES = {
  green: 'bg-[#e7f4ec] border-[#c8e9d4] text-[#149042]',
  red: 'bg-[#fdedef] border-[#f2c7ce] text-[#c83e50]',
  gray: 'bg-[#f5f6f7] border-[#d9dde2] text-[#8a929b]',
  amber: 'bg-[#fff4e8] border-[#f1d8c5] text-[#b97855]',
  purple: 'bg-[#f4f0ff] border-[#ddd2ff] text-[#8066b5]',
  teal: 'bg-[#e8f8f7] border-[#bde8e5] text-[#268f89]',
} as const

export type StatusPillTone = keyof typeof STATUS_PILL_TONES

/** Rounded, outlined status label, e.g. "Selesai" in green or "Void" in red */
export default function StatusPill({ tone, children }: { tone: StatusPillTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-xl border px-3 py-1 text-xs leading-[1.4] font-medium whitespace-nowrap ${STATUS_PILL_TONES[tone]}`}
    >
      {children}
    </span>
  )
}
