import type { ReactNode } from 'react'

/** The facts of a document: name on the left, value on the right */
export default function FactList({ facts }: { facts: [label: string, value: ReactNode][] }) {
  return (
    <dl className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      {facts.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="shrink-0 text-[#6a7789]">{label}</dt>
          <dd className="min-w-0 text-right font-medium break-words text-[#20242d]">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
