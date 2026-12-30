import { Info } from 'lucide-react'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { menuTitle, routeByLabel } from '../../lib/menuAccess'
import type { GuideSection, GuideTopic } from './types'

/** Shows **text** as bold */
function GuideText({ text }: { text: string }) {
  return text.split('**').map((part, index) =>
    index % 2 === 1 ? (
      <strong key={index} className="font-semibold text-[#20242d]">
        {part}
      </strong>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  )
}

export default function GuideArticle({ topic }: { topic: GuideTopic }) {
  return (
    <article className="flex w-full flex-col gap-6 rounded-2xl border border-[#ebedf1] bg-white p-4 sm:p-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-lg leading-[1.4] font-semibold text-[#20242d] sm:text-xl">{topic.title}</h2>
        <p className="text-sm leading-[1.5] text-[#6a7789]">{topic.summary}</p>
      </header>

      {topic.sections.map((section) => (
        <Section key={section.title} section={section} />
      ))}

      {topic.menu && (
        <Link
          to={routeByLabel[topic.menu]}
          className="flex h-10 items-center justify-center self-start rounded-lg bg-[#4e5bd6] px-4 text-sm font-semibold text-[#fdfeff] no-underline hover:bg-[#3f4bc0]"
        >
          Buka {menuTitle(topic.menu)}
        </Link>
      )}
    </article>
  )
}

function Section({ section: { title, steps, points, note } }: { section: GuideSection }) {
  return (
    <section className="flex w-full flex-col gap-3">
      <h3 className="text-[15px] leading-[1.4] font-semibold text-[#20242d]">{title}</h3>
      {steps && (
        <ol className="flex w-full flex-col gap-3">
          {steps.map((step, index) => (
            <li key={step} className="flex items-start gap-3 text-sm leading-[1.6] text-[#4a5361]">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#edeffb] text-xs font-semibold text-[#4e5bd6]">
                {index + 1}
              </span>
              <span className="min-w-0">
                <GuideText text={step} />
              </span>
            </li>
          ))}
        </ol>
      )}
      {points && (
        <ul className="flex w-full list-disc flex-col gap-2 pl-5 text-sm leading-[1.6] text-[#4a5361]">
          {points.map((point) => (
            <li key={point}>
              <GuideText text={point} />
            </li>
          ))}
        </ul>
      )}
      {note && (
        <p className="flex w-full items-start gap-2.5 rounded-xl bg-[#f7f8fc] px-3.5 py-3 text-[13px] leading-[1.6] text-[#6a7789]">
          <Info size={16} className="mt-0.5 shrink-0 text-[#4e5bd6]" />
          <span className="min-w-0">
            <GuideText text={note} />
          </span>
        </p>
      )}
    </section>
  )
}
