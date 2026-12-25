import type { BadgeTone } from './aiProvider'

const BADGE_STYLES: Record<BadgeTone, { bg: string; border: string; text: string }> = {
  success: { bg: '#e7f4ec', border: '#c8e9d4', text: '#149042' },
  neutral: { bg: '#f5f6f7', border: '#d9dde2', text: '#8a929b' },
  danger: { bg: '#fdedef', border: '#f2c7ce', text: '#c83e50' },
}

export default function AIStatusBadge({ tone, label }: { tone: BadgeTone; label: string }) {
  const style = BADGE_STYLES[tone]
  return (
    <span
      className="rounded-xl border px-3 py-1 text-xs leading-[1.4] font-medium whitespace-nowrap"
      style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
    >
      {label}
    </span>
  )
}
