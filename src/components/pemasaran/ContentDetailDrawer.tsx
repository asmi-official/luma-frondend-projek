import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import TextField from '@mui/material/TextField'
import { X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useContentAction } from '../../api/marketingContents'
import { getApiErrorMessage } from '../../lib/apiError'
import { MARKETING_CONTENT_STATUSES, PUBLICATION_STATUSES, type MarketingContent } from '../../pages/pemasaran/types'
import AssetThumb from './AssetThumb'
import { contentSubtitle, contentTitle, isUploaded } from './contentLabels'
import ContentDetailActions, { type ContentDetailMode } from './ContentDetailActions'
import ContentMedia from './ContentMedia'
import ContentScenesPanel from './ContentScenesPanel'
import { dialogInputSx } from '../global/inputStyles'

const buttonSx = {
  height: '36px',
  px: '14px',
  textTransform: 'none',
  borderRadius: '8px',
  fontWeight: 600,
  boxShadow: 'none',
} as const

/** The panel a footer button opens sits below the fold. A stable ref, so typing in it does not scroll again */
const scrollToPanel = (panel: HTMLElement | null) => panel?.scrollIntoView({ block: 'end' })

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex w-full items-start gap-3 text-sm">
      <p className="w-24 shrink-0 text-[#8f99a7]">{label}</p>
      <div className="min-w-0 flex-1 text-[#20242d]">{children}</div>
    </div>
  )
}

type ContentDetailDrawerProps = {
  /** always the latest copy from the list, so the drawer updates while the AI works. Key the drawer by content id */
  content: MarketingContent | null
  onClose: () => void
  onDone: (message: { title: string; description: string }) => void
}

/** Review one content: the image, slides or video, the caption (editable), what it was made from, and the decision */
export default function ContentDetailDrawer({ content, onClose, onDone }: ContentDetailDrawerProps) {
  const action = useContentAction()
  // null = not edited: follows the saved value, which changes while the AI works
  const [captionDraft, setCaption] = useState<string | null>(null)
  const [promptDraft, setRegeneratePrompt] = useState<string | null>(null)
  const [mode, setMode] = useState<ContentDetailMode>('review')
  const [error, setError] = useState<string | null>(null)

  if (!content) return <Drawer anchor="right" open={false} />
  const caption = captionDraft ?? content.caption ?? ''
  const regeneratePrompt = promptDraft ?? content.prompt

  const status = MARKETING_CONTENT_STATUSES[content.status]
  const isRunning = content.status === 'queued' || content.status === 'generating'
  const isReviewable = ['draft', 'approved', 'rejected'].includes(content.status)
  const captionChanged = caption.trim() !== (content.caption ?? '').trim()
  const isVideo = content.media_type === 'video'
  const isStory = content.media_type === 'story'
  const uploaded = isUploaded(content)
  const scenes = content.scenes ?? []
  // a video or carousel that stopped halfway (e.g. out of quota) keeps its finished parts, the rest can be continued
  const partsMissing = isVideo ? scenes.filter((scene) => scene.status !== 'done').length : content.slides.filter((slide) => !slide.url).length
  const partName = isVideo ? 'adegan' : 'slide'

  const run = (input: Parameters<typeof action.mutate>[0], message: { title: string; description: string }, closeAfter = false) => {
    setError(null)
    action.mutate(input, {
      onSuccess: () => {
        setCaption(null)
        setRegeneratePrompt(null)
        setMode('review')
        onDone(message)
        if (closeAfter) onClose()
      },
      onError: (err) => setError(getApiErrorMessage(err)),
    })
  }

  return (
    <Drawer
      anchor="right"
      open
      onClose={action.isPending ? undefined : onClose}
      slotProps={{
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.4)' } },
        paper: { sx: { width: '600px', maxWidth: '100vw', boxShadow: '-8px 0px 32px 0px rgba(16, 24, 40, 0.16)' } },
      }}
    >
      <div className="flex h-full w-full flex-col bg-white">
        <div className="flex w-full shrink-0 items-center gap-3 border-b border-[#e7e9ed] px-4 sm:px-6 py-[18px]">
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="truncate text-base leading-[1.4] font-semibold text-[#20242d]">
              {contentTitle(content)}
            </p>
            <p className="text-xs leading-[1.4] text-[#8f99a7]">
              {contentSubtitle(content)}
            </p>
          </div>
          <span
            className="shrink-0 rounded-xl border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap"
            style={{ backgroundColor: status.bg, borderColor: status.border, color: status.text }}
          >
            {status.label}
          </span>
          <button type="button" onClick={onClose} aria-label="Tutup detail konten" className="flex size-5 shrink-0 items-center justify-center text-[#6a7789]">
            <X size={20} strokeWidth={1} absoluteStrokeWidth />
          </button>
        </div>

        <div className="flex min-h-0 w-full flex-1 flex-col gap-5 overflow-y-auto p-4 sm:p-6 [&>*]:shrink-0">
          {error && <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">{error}</p>}

          <ContentMedia content={content} />

          {isVideo && (
            <ContentScenesPanel
              content={content}
              locked={isRunning}
              busy={action.isPending}
              onAction={(input, message) => run(input, message)}
            />
          )}

          {isReviewable && !isStory && (
            <div className="flex w-full flex-col gap-2">
              <label className="text-sm font-medium text-[#20242d]">Caption</label>
              <TextField
                value={caption}
                onChange={(event) => setCaption(event.target.value)}
                multiline
                minRows={6}
                slotProps={{ htmlInput: { maxLength: 2200 } }}
                sx={dialogInputSx}
                fullWidth
              />
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#8f99a7]">{caption.length}/2200</p>
                {captionChanged && (
                  <Button
                    variant="outlined"
                    disabled={action.isPending || !caption.trim()}
                    onClick={() => run({ action: 'caption', id: content.id, caption: caption.trim() }, { title: 'Caption disimpan', description: 'Perubahan caption tersimpan.' })}
                    sx={{ ...buttonSx, borderColor: '#4e5bd6', color: '#4e5bd6' }}
                  >
                    Simpan Caption
                  </Button>
                )}
              </div>
            </div>
          )}

          <div className="flex w-full flex-col gap-3 rounded-2xl border border-[#ebedf1] p-4">
            {content.scheduled_at && (
              <InfoRow label="Jadwal">
                {content.schedule?.name ?? (content.schedule_id ? 'Jadwal dihapus' : uploaded ? 'Unggah Konten' : 'Buat Konten')} ·{' '}
                {new Date(content.scheduled_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })} WIB
              </InfoRow>
            )}
            {content.publications.length > 0 && (
              <InfoRow label="Tayang di">
                <span className="flex flex-col gap-1">
                  {content.publications.map((publication) => {
                    const status = PUBLICATION_STATUSES[publication.status]
                    return (
                      <span key={publication.id} className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="text-[#20242d]">{publication.account?.account_name ?? 'Akun dihapus'}</span>
                        <span className="rounded-lg border px-1.5" style={{ backgroundColor: status.bg, borderColor: status.border, color: status.text }}>
                          {status.label}
                        </span>
                        {publication.permalink && (
                          <a href={publication.permalink} target="_blank" rel="noreferrer" className="text-[#4e5bd6] underline">
                            lihat post
                          </a>
                        )}
                      </span>
                    )
                  })}
                </span>
              </InfoRow>
            )}
            {!uploaded && (
              <>
                <InfoRow label={content.schedule_id ? 'Ide' : 'Perintah'}>{content.prompt || <span className="text-[#8f99a7]">{content.is_manual ? 'Bebas, sesuai brief' : 'AI sedang memilih ide'}</span>}</InfoRow>
                <InfoRow label="Warna">
                  <span className="flex flex-wrap items-center gap-1.5">
                    {content.brand_colors.map((color) => (
                      <span key={color} className="flex items-center gap-1 text-xs text-[#6a7789]">
                        <span className="size-3.5 rounded border border-black/10" style={{ backgroundColor: color }} />
                        {color}
                      </span>
                    ))}
                  </span>
                </InfoRow>
                <InfoRow label="Referensi">
                  {content.references.length === 0 ? (
                    <span className="text-[#8f99a7]">Tanpa referensi</span>
                  ) : (
                    <span className="flex flex-wrap gap-2">
                      {content.references.map(
                        (reference) =>
                          reference.asset && (
                            <span key={reference.id} title={reference.asset.name}>
                              <AssetThumb asset={reference.asset} className="size-14 rounded-lg border border-[#ebedf1]" />
                            </span>
                          ),
                      )}
                    </span>
                  )}
                </InfoRow>
              </>
            )}
            {content.evaluation && (
              <InfoRow label="Evaluasi AI">
                <p className="text-xs leading-[1.6] whitespace-pre-line text-[#6a7789]">{content.evaluation}</p>
                <p className="mt-1 text-xs text-[#8f99a7]">Dari hasil postingan 90 hari terakhir, dipakai untuk membuat konten ini.</p>
              </InfoRow>
            )}
            {content.style_notes && (
              <InfoRow label="Gaya ditiru">
                <p className="text-xs leading-[1.6] whitespace-pre-line text-[#6a7789]">{content.style_notes}</p>
              </InfoRow>
            )}
            <InfoRow label="Dibuat">
              {new Date(content.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })} oleh {content.created_by}
            </InfoRow>
            {content.reviewed_by && (
              <InfoRow label="Ditinjau">
                {content.reviewed_at && new Date(content.reviewed_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })} oleh{' '}
                {content.reviewed_by}
              </InfoRow>
            )}
          </div>

          {mode === 'regenerate' && (
            <div ref={scrollToPanel} className="flex w-full flex-col gap-2 rounded-2xl border border-[#ebedf1] p-4">
              <label className="text-sm font-medium text-[#20242d]">Perintah untuk Buat Ulang</label>
              <TextField
                value={regeneratePrompt}
                onChange={(event) => setRegeneratePrompt(event.target.value)}
                multiline
                minRows={3}
                slotProps={{ htmlInput: { maxLength: 2000 } }}
                sx={dialogInputSx}
                fullWidth
              />
              <p className="text-xs text-[#8f99a7]">
                {isVideo
                  ? `Storyboard dan semua ${scenes.length || ''} adegan dibuat ulang dari awal (memakai kuota video sebanyak jumlah adegan). Untuk mengganti satu adegan saja, pakai Buat ulang adegan.`
                  : content.media_type === 'carousel'
                    ? 'Semua slide dirancang dan dibuat ulang dari awal (memakai kuota gambar minimal sebanyak jumlah slide).'
                    : 'Referensi, ukuran, dan kategori tetap sama. Gambar lama diganti setelah gambar baru jadi.'}
              </p>
            </div>
          )}

          {mode === 'delete' && (
            <p ref={scrollToPanel} className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">
              Konten dan gambarnya akan dihapus permanen dari daftar. Tekan Ya, Hapus untuk memastikan.
            </p>
          )}
        </div>

        <ContentDetailActions
          content={content}
          mode={mode}
          onModeChange={setMode}
          busy={action.isPending}
          resumeLabel={!isRunning && partsMissing > 0 ? `${partsMissing} ${partName}` : null}
          canRegenerate={!isRunning && !uploaded}
          canSubmitRegenerate={Boolean(regeneratePrompt.trim())}
          canReview={isReviewable}
          captionChanged={captionChanged}
          onDelete={() => run({ action: 'delete', id: content.id }, { title: 'Konten dihapus', description: 'Konten sudah dihapus.' }, true)}
          onResume={() =>
            run(
              { action: 'resume', id: content.id },
              { title: 'Konten dilanjutkan', description: `${partsMissing} ${partName} yang belum jadi sedang dibuat.` },
            )
          }
          onRegenerate={() =>
            run(
              { action: 'regenerate', id: content.id, prompt: regeneratePrompt.trim() },
              { title: 'Konten dibuat ulang', description: content.is_manual ? 'Unggah gambar barunya di sini.' : 'AI sedang membuat versi baru.' },
            )
          }
          onReject={() => run({ action: 'reject', id: content.id }, { title: 'Konten ditolak', description: 'Konten tidak akan dijadwalkan.' })}
          onApprove={() => run({ action: 'approve', id: content.id }, { title: 'Konten disetujui', description: 'Konten siap dijadwalkan tayang.' })}
        />
      </div>
    </Drawer>
  )
}
