import { Loader2 } from 'lucide-react'
import type { MarketingContent } from '../../pages/pemasaran/types'
import { isUploaded } from './contentLabels'
import MakerWaiting, { FinishByHand } from './MakerWaiting'
import ManualContentPanel from './ManualContentPanel'

/** What the AI is busy with, and how long it usually takes */
function RunningNote({ content }: { content: MarketingContent }) {
  const scenes = content.scenes ?? []
  const parts = content.media_type === 'video' ? scenes.map((scene) => scene.status === 'done') : content.slides.map((slide) => slide.url !== null)
  const partName = content.media_type === 'video' ? 'adegan' : 'slide'
  const current = Math.min(parts.filter(Boolean).length + 1, parts.length)
  const hint = {
    video: `Video ${content.duration_sec ?? 8} detik dibuat per adegan (±1–3 menit per adegan), lalu disambung.`,
    carousel: `${content.slide_count ?? ''} slide dibuat satu per satu, biasanya 1–2 menit per slide.`,
    story: 'Biasanya kurang dari 2 menit.',
    image: 'Biasanya kurang dari 2 menit.',
  }[content.media_type]

  return (
    <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-2xl bg-[#f7f8fc] px-4 text-center">
      <Loader2 size={28} className="animate-spin text-[#4e5bd6]" />
      <p className="text-sm font-medium text-[#20242d]">
        {content.status === 'queued'
          ? 'Menunggu antrean AI...'
          : parts.length > 0
            ? `AI membuat ${partName} ${current} dari ${parts.length}...`
            : 'AI sedang membuat konten...'}
      </p>
      <p className="max-w-xs text-xs text-[#8f99a7]">{hint} Halaman ini diperbarui sendiri.</p>
    </div>
  )
}

/** Slides in order; each opens at full size, where it can be saved */
function SlideStrip({ content }: { content: MarketingContent }) {
  return (
    <div className="flex w-full snap-x gap-3 overflow-x-auto pb-2" aria-label="Slide konten">
      {content.slides.map((slide, index) => (
        <div key={slide.file_id ?? index} className="flex w-[70%] shrink-0 snap-start flex-col gap-1 sm:w-[46%]">
          {slide.url ? (
            <a href={slide.url} target="_blank" rel="noreferrer" className="block w-full overflow-hidden rounded-2xl border border-[#ebedf1] bg-[#f7f8fc]">
              <img src={slide.url} alt={`Slide ${index + 1}`} loading="lazy" className="w-full object-contain" />
            </a>
          ) : (
            <span className="flex aspect-[4/5] w-full items-center justify-center rounded-2xl border border-dashed border-[#c7c9ce] text-xs text-[#8f99a7]">
              Belum dibuat
            </span>
          )}
          <p className="text-center text-xs text-[#8f99a7]">
            {index + 1} dari {content.slides.length}
          </p>
        </div>
      ))}
    </div>
  )
}

function Result({ content }: { content: MarketingContent }) {
  if (content.media_type === 'carousel') return content.slides.length > 0 ? <SlideStrip content={content} /> : null
  if (!content.result_url) return null
  if (content.media_type === 'video') {
    return (
      <video
        src={content.result_url}
        poster={content.thumbnail_url ?? undefined}
        controls
        playsInline
        className="mx-auto max-h-[560px] w-auto rounded-2xl border border-[#ebedf1] bg-black"
      />
    )
  }
  return (
    <a href={content.result_url} target="_blank" rel="noreferrer" className="block w-full overflow-hidden rounded-2xl border border-[#ebedf1] bg-[#f7f8fc]">
      <img src={content.result_url} alt="Gambar konten" className="mx-auto max-h-[560px] w-auto object-contain" />
    </a>
  )
}

/** Top of the content detail: what to do by hand, the progress while the AI works, why it failed, or the finished image, slides or video */
export default function ContentMedia({ content }: { content: MarketingContent }) {
  if (content.status === 'queued' && content.is_manual) return <ManualContentPanel content={content} />
  if (content.status === 'queued' && content.maker) return <MakerWaiting content={content} />
  if (content.status === 'queued' || content.status === 'generating') return <RunningNote content={content} />
  if (content.status !== 'failed') return <Result content={content} />
  return (
    <>
      <div className="flex w-full flex-col gap-2 rounded-2xl border border-[#f2c7ce] bg-[#fdedef] p-4">
        <p className="text-sm font-medium text-[#c83e50]">Konten gagal dibuat</p>
        <p className="text-xs leading-[1.6] text-[#c83e50]">{content.error ?? 'Terjadi kesalahan.'}</p>
      </div>
      {content.media_type === 'carousel' && <Result content={content} />}
      {content.media_type !== 'video' && !isUploaded(content) && <FinishByHand content={content} />}
    </>
  )
}
