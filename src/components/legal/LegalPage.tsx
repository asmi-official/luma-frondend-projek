import type { ReactNode } from 'react'
import logo from '../../assets/logo.svg'
import DocSection from '../dokumentasi-api/DocSection'
import LegalLinks from './LegalLinks'

export type LegalSection = { title: string; intro?: string; points?: string[] }

type LegalPageProps = { title: string; description: string; updatedAt: string; sections: LegalSection[]; children?: ReactNode }

/** Public page made of titled sections, readable without a login */
export default function LegalPage({ title, description, updatedAt, sections, children }: LegalPageProps) {
  return (
    <main className="min-h-screen bg-[#f7f8fc] px-4 py-6 sm:py-10">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <header className="flex flex-col gap-2">
          <img src={logo} alt="Luma" className="h-8 self-start" />
          <h1 className="pt-3 text-2xl leading-[1.3] font-semibold text-[#20242d]">{title}</h1>
          <p className="text-sm leading-[1.6] text-[#6a7789]">{description}</p>
          <p className="text-[13px] text-[#6a7789]">Berlaku sejak {updatedAt}</p>
        </header>
        {children}
        {sections.map(({ title: heading, intro, points }) => (
          <DocSection key={heading} title={heading}>
            {intro && <p>{intro}</p>}
            {points && (
              <ul className="flex list-disc flex-col gap-1.5 pl-5">
                {points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
          </DocSection>
        ))}
        <LegalLinks className="pb-4" />
      </div>
    </main>
  )
}
