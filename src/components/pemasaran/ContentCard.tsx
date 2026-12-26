import { Bot, CalendarClock, CircleDashed, ImageUp, Images, Loader2, Play, type LucideIcon } from 'lucide-react'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import { MARKETING_CONTENT_STATUSES, type ContentMediaType, type MarketingContent } from '../../pages/pemasaran/types'
import { contentCover, contentSubtitle, contentTitle, isUploaded } from './contentLabels'

/** "Sen, 7 Des · 10:00" in WIB */
const formatPublishAt = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })

/** Shown on the picture of everything that is not a single image */
const TYPE_BADGES: Partial<Record<ContentMediaType, { icon: LucideIcon; label: (content: MarketingContent) => string }>> = {
  video: { icon: Play, label: (content) => `${content.duration_sec ?? 8} dtk` },
  carousel: { icon: Images, label: (content) => `${content.slide_count ?? content.slides.length} slide` },
  story: { icon: CircleDashed, label: () => 'Story' },
}

/** One content in the Konten grid */
export default function ContentCard({ content, onOpen }: { content: MarketingContent; onOpen: () => void }) {
  const status = MARKETING_CONTENT_STATUSES[content.status]
  const typeBadge = TYPE_BADGES[content.media_type]
  const cover = contentCover(content)
  const waitsFor = content.status !== 'queued' ? null : content.is_manual ? 'gambarmu' : (content.maker?.name ?? null)
  const isRunning = content.status === 'queued' || content.status === 'generating'

  const emptyText = isUploaded(content) ? 'Tanpa caption' : content.is_manual ? 'Salin briefnya, lalu unggah gambarnya' : 'AI sedang memilih ide konten'

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full flex-col overflow-hidden rounded-2xl border border-[#ebedf1] bg-white text-left transition-shadow hover:shadow-[0_4px_16px_rgba(16,24,40,0.08)]"
    >
      <div className="relative aspect-[4/5] w-full bg-[#f7f8fc]">
        {waitsFor ? (
          <span className="flex size-full flex-col items-center justify-center gap-2 px-4 text-center text-xs text-[#4e5bd6]">
            {content.is_manual ? <ImageUp size={22} /> : <Bot size={22} />}
            <span className="line-clamp-2">Menunggu {waitsFor}</span>
          </span>
        ) : isRunning ? (
          <span className="flex size-full flex-col items-center justify-center gap-2 text-xs text-[#4e5bd6]">
            <Loader2 size={22} className="animate-spin" />
            {content.status === 'queued' ? 'Menunggu antrean' : 'AI sedang membuat'}
          </span>
        ) : content.status === 'failed' ? (
          <span className="flex size-full flex-col items-center justify-center gap-2 px-4 text-center text-xs text-[#c83e50]">
            <DynamicLucideIcon name="circle-alert" size={22} />
            <span className="line-clamp-3">{content.error ?? 'Gagal dibuat'}</span>
          </span>
        ) : (
          cover && <img src={cover} alt="" loading="lazy" className="size-full object-cover" />
        )}
        {typeBadge && (
          <span className="absolute right-2 bottom-2 sm:right-3 sm:bottom-3 flex items-center gap-1 rounded-lg bg-black/60 px-2 py-0.5 text-xs font-medium text-white">
            <typeBadge.icon size={12} /> {typeBadge.label(content)}
          </span>
        )}
        <span
          className="absolute top-2 left-2 rounded-xl border px-2 sm:top-3 sm:left-3 sm:px-2.5 py-0.5 text-xs font-medium whitespace-nowrap"
          style={{ backgroundColor: status.bg, borderColor: status.border, color: status.text }}
        >
          {status.label}
        </span>
      </div>
      <div className="flex w-full flex-col gap-1.5 p-3 sm:p-4">
        <p className="line-clamp-2 text-sm font-semibold text-[#20242d] sm:line-clamp-1">
          {contentTitle(content)}
        </p>
        <p className="truncate text-xs text-[#8f99a7]">
          {contentSubtitle(content)}
        </p>
        <p className="line-clamp-2 min-h-[36px] text-xs leading-[1.5] text-[#6a7789]">{content.caption ?? (content.prompt || emptyText)}</p>
        {content.scheduled_at && (
          <div className="flex flex-col gap-1 border-t border-[#f0f1f4] pt-2">
            <p className="flex items-start gap-1.5 text-xs font-medium text-[#20242d]">
              <CalendarClock size={13} className="mt-px shrink-0 text-[#4e5bd6]" />
              <span className="line-clamp-2">Tayang {formatPublishAt(content.scheduled_at)} WIB</span>
            </p>
            <p className="truncate text-xs text-[#8f99a7]">
              {content.publications.length > 0
                ? `Ke ${content.publications.map((publication) => publication.account?.account_name ?? 'akun dihapus').join(', ')}`
                : (content.schedule?.name ?? (content.schedule_id ? 'Jadwal dihapus' : isUploaded(content) ? 'Unggah Konten' : 'Buat Konten'))}
            </p>
          </div>
        )}
      </div>
    </button>
  )
}
