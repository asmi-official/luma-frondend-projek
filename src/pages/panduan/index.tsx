import { ArrowLeft, SearchX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import DashboardLayout from '../../components/global/DashboardLayout'
import EmptyState from '../../components/global/EmptyState'
import { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import { findTopics, guidePath } from '../../components/panduan/guide'
import GuideArticle from '../../components/panduan/GuideArticle'
import GuideTopicList from '../../components/panduan/GuideTopicList'
import { useAccess } from '../../hooks/useAccess'

/** Phones show the list or one topic; from lg they stand side by side */
export default function Guide() {
  const { menus } = useAccess()
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const topRef = useRef<HTMLDivElement>(null)

  const allTopics = findTopics(menus).flatMap((group) => group.topics)
  const picked = allTopics.find((topic) => topic.id === searchParams.get('topik'))
  const shown = picked ?? allTopics[0]
  const groups = findTopics(menus, search)

  // The address only changes its query, so the page would stay scrolled down inside the new topic
  useEffect(() => {
    topRef.current?.scrollIntoView()
  }, [picked?.id])

  return (
    <DashboardLayout pageTitle="Panduan">
      <div ref={topRef} className="flex w-full flex-col gap-5 px-4 pt-4 pb-8 sm:px-7 sm:pt-6">
        <div className={picked ? 'hidden lg:block' : ''}>
          <PageHeader title="Panduan" description="Cara memakai Luma, langkah demi langkah." />
        </div>

        <div className="flex w-full items-start gap-6">
          <div className={`w-full flex-col gap-4 lg:flex lg:w-[340px] lg:shrink-0 ${picked ? 'hidden' : 'flex'}`}>
            <ToolbarSearch value={search} onChange={setSearch} placeholder="Cari, mis. QRIS atau tutup kasir" />
            {groups.length > 0 ? (
              <GuideTopicList groups={groups} activeId={shown?.id} />
            ) : (
              <EmptyState
                icon={<SearchX size={22} />}
                title="Panduannya belum ada"
                description="Coba kata lain, atau tanyakan ke tim Luma lewat Bantuan & Feedback."
                action={
                  <Link to="/bantuan" className="text-sm font-semibold text-[#4e5bd6] no-underline">
                    Buka Bantuan & Feedback
                  </Link>
                }
              />
            )}
          </div>

          <div className={`min-w-0 flex-1 flex-col gap-3 lg:flex ${picked ? 'flex' : 'hidden'}`}>
            <Link to={guidePath()} className="flex h-9 items-center gap-1.5 self-start text-sm font-semibold text-[#4e5bd6] no-underline lg:hidden">
              <ArrowLeft size={16} />
              Semua panduan
            </Link>
            {shown && <GuideArticle key={shown.id} topic={shown} />}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
