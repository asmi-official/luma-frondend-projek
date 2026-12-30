import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type OptionCardProps = { title: string; description: ReactNode; icon?: LucideIcon; pill?: ReactNode; isMain?: boolean; disabled?: boolean; onClick: () => void }

/** One way to go on in a panel */
export function OptionCard({ title, description, icon: Icon, pill, isMain = false, disabled, onClick }: OptionCardProps) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left leading-[1.5] hover:border-[#4e5bd6] disabled:opacity-60 ${isMain ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#ebedf1] bg-white'}`}>
      {Icon && <Icon size={22} strokeWidth={1.5} className={`shrink-0 ${isMain ? 'text-[#4e5bd6]' : 'text-[#6a7789]'}`} />}
      <span className="min-w-0 flex-1 break-words">
        <span className="block text-sm font-semibold text-[#20242d]">{title}</span>
        <span className="block text-[13px] text-[#6a7789]">{description}</span>
        {pill && <span className="mt-1.5 block">{pill}</span>}
      </span>
      <ChevronRight size={18} className="shrink-0 text-[#8f99a7]" />
    </button>
  )
}
