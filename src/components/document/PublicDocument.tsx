import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import logo from '../../assets/logo.svg'

/** Page of one document that someone without an account opens from WhatsApp */
export function PublicDocument({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-dvh bg-[#f7f8fc] px-4 py-6">
      <div className="mx-auto flex w-full max-w-[520px] flex-col gap-4">
        {children}
        <img src={logo} alt="Luma" className="mx-auto h-5" />
      </div>
    </main>
  )
}

type DocumentHeadingProps = { number: string; title: string; description: ReactNode; icon: LucideIcon; color: string }

/** What the document is and how it stands */
export function DocumentHeading({ number, title, description, icon: Icon, color }: DocumentHeadingProps) {
  return (
    <header className="flex flex-col items-center gap-1 rounded-2xl bg-white px-4 py-6 text-center">
      <p className="text-sm font-medium break-all text-[#6a7789]">{number}</p>
      <Icon size={36} className={`my-1 ${color}`} />
      <h1 className="text-xl font-bold text-[#20242d]">{title}</h1>
      <p className="max-w-full text-[13px] leading-[1.5] break-words text-[#6a7789]">{description}</p>
    </header>
  )
}

export function DocumentSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-[#f0f1f5] bg-white p-4 text-[13px] leading-[1.5] sm:p-6">
      <h2 className="text-base font-semibold text-[#20242d]">{title}</h2>
      {children}
    </section>
  )
}

/** Name on the left, value on the right; what is empty is left out */
export function DocumentFacts({ facts }: { facts: [label: string, value: ReactNode][] }) {
  return (
    <dl className="flex flex-col gap-2">
      {facts.map(
        ([label, value]) =>
          value && (
            <div key={label} className="flex items-start justify-between gap-4">
              <dt className="shrink-0 text-[#6a7789]">{label}</dt>
              <dd className="min-w-0 text-right font-medium break-words text-[#20242d]">{value}</dd>
            </div>
          ),
      )}
    </dl>
  )
}
