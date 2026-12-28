import { Ban, CalendarClock, Check, Copy, Download, ExternalLink, RotateCw, Settings2, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ContentMediaType, MarketingPublication } from '../../../pages/pemasaran/types'
import { contentCover, isUploaded } from '../contentLabels'
import AccountAvatar from './AccountAvatar'
import { canSetUpTikTok, isAutomatic, isDeletable, isTikTokApproved, publicationBadge, type Badge } from './publicationStatus'
import { formatTime } from './scheduleFormat'

function StatusBadge({ badge }: { badge: Badge }) {
  return (
    <span
      className="shrink-0 rounded-xl border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap"
      style={{
        backgroundColor: badge.bg,
        borderColor: badge.border,
        color: badge.text,
      }}
    >
      {badge.label}
    </span>
  )
}

const smallButtonClass =
  'flex h-8 items-center gap-1.5 rounded-lg border border-[#e9e9ea] px-2.5 text-xs font-medium text-[#20242d] hover:border-[#c7c9ce] disabled:opacity-50'

function SmallButton({ onClick, icon, children, disabled }: { onClick: () => void; icon: ReactNode; children: ReactNode; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={smallButtonClass}>
      {icon}
      {children}
    </button>
  )
}

const TYPE_LABELS: Partial<Record<ContentMediaType, string>> = { carousel: 'Slide', story: 'Story', video: 'Video' }

type PublicationRowProps = {
  publication: MarketingPublication
  busy: boolean
  onRetry: () => void
  onCancel: () => void
  onMarkPublished: () => void
  onCopyCaption: () => void
  onReview: () => void
  onSetUpTikTok: () => void
  onDelete: () => void
}

/** One account at one publish time: what goes out, its status, and what the owner can do about it */
export default function PublicationRow({ publication, busy, onRetry, onCancel, onMarkPublished, onCopyCaption, onReview, onSetUpTikTok, onDelete }: PublicationRowProps) {
  const { content, account, status } = publication
  const cover = content && contentCover(content)
  const typeLabel = content && TYPE_LABELS[content.media_type]
  // a carousel is saved slide by slide, everything else is one file
  const files = content?.media_type === 'carousel' ? content.slides.flatMap((slide) => slide.url ?? []) : [content?.result_url ?? '']
  const contentStatus = content?.status ?? ''
  const needsReview =
    status === 'pending' && (['failed', 'rejected'].includes(contentStatus) || (contentStatus === 'queued' && content?.is_manual) || (contentStatus === 'draft' && !isAutomatic(publication)))
  const setsUpTikTok = canSetUpTikTok(publication)
  const uploadByHand = (status === 'manual' || status === 'failed') && Boolean(content?.result_url)

  return (
    <div className="flex w-full flex-col gap-3 rounded-2xl border border-[#ebedf1] bg-white p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="w-12 shrink-0 text-sm font-semibold text-[#20242d]">{formatTime(publication.scheduled_at)}</span>
        {cover ? (
          <img
            src={cover}
            alt=""
            className="size-12 shrink-0 rounded-lg border border-[#ebedf1] object-cover"
          />
        ) : (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#f5f6f7] text-[#a9b0bb]">
            <CalendarClock size={18} />
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <AccountAvatar account={account} size="size-5" />
            <span className="truncate text-sm font-medium text-[#20242d]">{account?.account_name ?? 'Akun dihapus'}</span>
            <span className="shrink-0 text-xs text-[#8f99a7]">· {account?.platform?.value_param ?? '-'}</span>
          </div>
          <p className="truncate text-xs text-[#6a7789]">
            {typeLabel && `${typeLabel} · `}
            {publication.schedule?.name ?? (publication.schedule_id ? 'Jadwal dihapus' : content && isUploaded(content) ? 'Unggah Konten' : 'Buat Konten')}
            {content?.prompt ? ` — ${content.prompt}` : ''}
          </p>
          {publication.error && <p className="text-xs text-[#c83e50]">{publication.error}</p>}
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
        <StatusBadge badge={publicationBadge(publication)} />
        {needsReview && (
          <SmallButton onClick={onReview} icon={<Check size={14} />}>
            {contentStatus === 'queued' ? 'Kerjakan' : 'Tinjau'}
          </SmallButton>
        )}
        {setsUpTikTok && (
          <SmallButton onClick={onSetUpTikTok} disabled={busy} icon={<Settings2 size={14} />}>
            {isTikTokApproved(publication) ? 'Ubah Posting TikTok' : 'Atur Posting TikTok'}
          </SmallButton>
        )}
        {status === 'published' && publication.permalink && (
          <a href={publication.permalink} target="_blank" rel="noreferrer" className={`${smallButtonClass} text-[#4e5bd6]`}>
            <ExternalLink size={14} /> Lihat Post
          </a>
        )}
        {uploadByHand && (
          <>
            {files.map((file, index) => (
              <a key={file} href={file} download target="_blank" rel="noreferrer" className={smallButtonClass}>
                <Download size={14} /> {files.length > 1 ? `Slide ${index + 1}` : 'Unduh'}
              </a>
            ))}
            {content?.caption && (
              <SmallButton onClick={onCopyCaption} icon={<Copy size={14} />}>
                Salin Caption
              </SmallButton>
            )}
          </>
        )}
        {(status === 'failed' || status === 'skipped') && (!setsUpTikTok || isTikTokApproved(publication)) && (
          <SmallButton onClick={onRetry} disabled={busy} icon={<RotateCw size={14} />}>
            Coba Ulang
          </SmallButton>
        )}
        {(status === 'manual' || status === 'failed' || status === 'skipped') && (
          <SmallButton onClick={onMarkPublished} disabled={busy} icon={<Check size={14} />}>
            Sudah Tayang
          </SmallButton>
        )}
        {status === 'pending' && (
          <SmallButton onClick={onCancel} disabled={busy} icon={<Ban size={14} />}>
            Batalkan
          </SmallButton>
        )}
        {isDeletable(publication) && (
          <button
            type="button"
            onClick={onDelete}
            disabled={busy}
            aria-label={`Hapus tayang ${account?.account_name ?? ''}`}
            title="Hapus dari daftar"
            className="flex size-8 items-center justify-center rounded-lg border border-[#e9e9ea] text-[#c83e50] hover:border-[#f2c7ce] hover:bg-[#fdedef] disabled:opacity-50"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  )
}
