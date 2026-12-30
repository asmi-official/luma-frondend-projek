import type { ReactNode } from 'react'

/** Light blue box that says what a step does, or what a document waits for */
export default function InfoNote({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="w-full rounded-lg bg-[#f6f7fe] px-3 py-2.5 text-[13px] leading-[1.5] break-words text-[#4d5057]">
      {title && <p className="font-semibold">{title}</p>}
      <div>{children}</div>
    </div>
  )
}
