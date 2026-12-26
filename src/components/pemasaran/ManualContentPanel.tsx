import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { useState } from 'react'
import { useManualBrief, useSubmitManualContent } from '../../api/contentMakers'
import { getApiErrorMessage } from '../../lib/apiError'
import type { MarketingContent } from '../../pages/pemasaran/types'
import CopyButton from '../global/CopyButton'
import { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import UploadImagesField from './UploadImagesField'
import { useUploadImages } from './useUploadImages'

const MAX_CAPTION = 2200

function BriefStep({ contentId }: { contentId: string }) {
  const { data: brief, error } = useManualBrief(contentId)
  if (error) return <FormErrorMessage message={getApiErrorMessage(error)} />
  if (!brief) return <p className="text-xs text-[#8f99a7]">Memuat brief...</p>
  return (
    <>
      <div className="flex w-full items-start gap-3 rounded-xl bg-[#f7f8fc] p-3">
        <p className="line-clamp-4 min-w-0 flex-1 text-xs leading-[1.6] whitespace-pre-line text-[#6a7789]">{brief.prompt}</p>
        <CopyButton value={brief.prompt} label="brief" />
      </div>
      {brief.attachments.length > 0 && (
        <>
          <p className="text-xs leading-[1.5] text-[#6a7789]">Buka dan simpan gambar ini, lalu lampirkan bersama briefnya:</p>
          <div className="flex w-full flex-wrap gap-2">
            {brief.attachments.map(({ name, url }) => (
              <a key={url} href={url} target="_blank" rel="noreferrer" title={name} className="size-14 overflow-hidden rounded-lg border border-[#ebedf1] bg-[#f7f8fc]">
                <img src={url} alt={name} loading="lazy" className="size-full object-contain" />
              </a>
            ))}
          </div>
        </>
      )}
    </>
  )
}

/** Finish a content by hand: copy its brief into any AI, then upload the images (and caption) that come out */
export default function ManualContentPanel({ content }: { content: MarketingContent }) {
  const submit = useSubmitManualContent()
  const [error, setError] = useState<string | null>(null)
  const { images, add, remove, move } = useUploadImages(setError)
  const [caption, setCaption] = useState('')
  const isStory = content.media_type === 'story'
  const imageCount = content.media_type === 'carousel' ? (content.slide_count ?? 1) : 1

  const send = () => {
    if (images.length !== imageCount) return setError(`Konten ini butuh ${imageCount} gambar.`)
    if (!isStory && !caption.trim()) return setError('Isi caption dulu.')
    setError(null)
    submit.mutate(
      { id: content.id, images: images.map((image) => image.file), caption: caption.trim() },
      { onError: (err) => setError(getApiErrorMessage(err, 'Gambar gagal diunggah. Silakan coba lagi.')) },
    )
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-2xl border border-[#ebedf1] p-4">
      <p className="text-sm font-semibold text-[#20242d]">1. Salin brief, tempel ke AI pilihanmu</p>
      <BriefStep contentId={content.id} />

      <p className="mt-2 text-sm font-semibold text-[#20242d]">2. Unggah {imageCount > 1 ? `${imageCount} gambar, urut sesuai slide` : 'gambarnya'}</p>
      <UploadImagesField images={images} isStory={isStory} onAdd={add} onRemove={remove} onMove={move} />

      {!isStory && (
        <>
          <p className="mt-2 text-sm font-semibold text-[#20242d]">3. Tempel captionnya</p>
          <TextField
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            placeholder="Caption dan hashtag dari AI"
            multiline
            minRows={4}
            slotProps={{ htmlInput: { maxLength: MAX_CAPTION, 'aria-label': 'Caption' } }}
            sx={dialogInputSx}
            fullWidth
          />
        </>
      )}

      <FormErrorMessage message={error} />
      <Button
        variant="contained"
        disableElevation
        disabled={submit.isPending}
        onClick={send}
        sx={{ height: '40px', bgcolor: '#4e5bd6', textTransform: 'none', borderRadius: '8px', fontWeight: 600, '&:hover': { bgcolor: '#3f4bc0' } }}
      >
        {submit.isPending ? 'Mengunggah...' : 'Simpan Hasil'}
      </Button>
    </div>
  )
}
