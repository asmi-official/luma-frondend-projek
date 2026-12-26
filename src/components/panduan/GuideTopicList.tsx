import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { guidePath } from './guide'
import type { GuideGroup } from './types'

type GuideTopicListProps = {
  groups: GuideGroup[]
  /** The topic shown beside the list (from lg) */
  activeId?: string
}

export default function GuideTopicList({ groups, activeId }: GuideTopicListProps) {
  return (
    <nav aria-label="Daftar panduan" className="flex w-full flex-col gap-5">
      {groups.map((group) => (
        <div key={group.title} className="flex w-full flex-col gap-2">
          <p className="px-1 text-xs font-semibold text-[#8f99a7]">{group.title}</p>
          <div className="flex w-full flex-col overflow-hidden rounded-xl border border-[#ebedf1] bg-white">
            {group.topics.map((topic) => (
              <Link
                key={topic.id}
                to={guidePath(topic.id)}
                aria-current={topic.id === activeId ? 'page' : undefined}
                className={`flex min-h-14 w-full items-center gap-3 border-b border-[#f0f1f5] px-4 py-2.5 no-underline last:border-b-0 hover:bg-[#f7f8fc] ${
                  topic.id === activeId ? 'lg:bg-[#edeffb]' : ''
                }`}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className={`text-sm leading-[1.4] font-medium text-[#20242d] ${topic.id === activeId ? 'lg:text-[#4e5bd6]' : ''}`}>
                    {topic.title}
                  </span>
                  <span className="text-xs leading-[1.4] text-[#6a7789]">{topic.summary}</span>
                </span>
                <ChevronRight size={16} className="shrink-0 text-[#b0b7c3]" />
              </Link>
            ))}
          </div>
        </div>
      ))}
    </nav>
  )
}
