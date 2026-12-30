import { Tag } from 'lucide-react'
import type { ReactNode } from 'react'

/** What a promo gives and until when, in the promo color */
export default function PromoNote({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl bg-[#fdf0f1] px-3.5 py-3 text-[13px] leading-[1.5]">
      <Tag size={16} className="mt-0.5 shrink-0 text-[#d1293d]" />
      <div className="min-w-0 break-words text-[#4d5057]">
        <p className="font-semibold text-[#b01f31]">{title}</p>
        {children}
      </div>
    </div>
  )
}
