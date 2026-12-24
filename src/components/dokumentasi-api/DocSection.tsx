import type { ReactNode } from 'react'

export default function DocSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex w-full flex-col gap-3 rounded-2xl border border-[#ebedf1] bg-white p-4 text-sm leading-[1.6] text-[#4a5568] sm:p-6">
      <h2 className="text-lg leading-[1.4] font-semibold text-[#20242d]">{title}</h2>
      {children}
    </section>
  )
}
