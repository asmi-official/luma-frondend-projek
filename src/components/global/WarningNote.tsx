import type { ReactNode } from 'react'

/** Amber box for something that needs attention but stops nobody */
export default function WarningNote({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div role="status" className="w-full rounded-lg border border-[#f1d8c5] bg-[#fff4e8] px-3 py-2.5 text-[13px] leading-[1.5] break-words text-[#8a5a3c]">
      <p className="font-semibold">{title}</p>
      {children && <div>{children}</div>}
    </div>
  )
}
