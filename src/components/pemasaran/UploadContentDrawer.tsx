import TextField from '@mui/material/TextField'
import { useState, type FormEvent } from 'react'
import { useUploadContent, type UploadPlacement } from '../../api/marketingContents'
import { useSocialAccounts } from '../../api/socialAccount'
import { getApiErrorMessage } from '../../lib/apiError'
import type { MarketingContent } from '../../pages/pemasaran/types'
import FieldLabel from '../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import RadioCards from '../global/RadioCards'
import { AccountPicker } from './PublishFields'
import { defaultPublishTime, publishTimeIso } from './publishTime'
import PublishTimeField from './PublishTimeField'
import UploadImagesField from './UploadImagesField'
import { MAX_UPLOAD_IMAGES, useUploadImages } from './useUploadImages'

const PLACEMENTS: { value: UploadPlacement; title: string; description: string }[] = [
  { value: 'feed', title: 'Postingan', description: 'Dua gambar atau lebih menjadi slide yang bisa digeser' },
  { value: 'story', title: 'Story', description: 'Tampil 24 jam. Setiap gambar menjadi satu Story' },
]

const MAX_CAPTION = 2200

type UploadContentDrawerProps = {
  branchId: string
  open: boolean
  onClose: () => void
  onUploaded: (contents: MarketingContent[], isLater: boolean) => void
}

/** Unggah Konten: post or schedule images that are already finished, without the AI (key it per open, so it starts empty) */
export default function UploadContentDrawer({ branchId, open, onClose, onUploaded }: UploadContentDrawerProps) {
  const socialAccounts = useSocialAccounts({ company_id: branchId, limit: 100 })
  const upload = useUploadContent()
  const [formError, setFormError] = useState<string | null>(null)
  const { images, add, remove, move } = useUploadImages(setFormError)
  const [placement, setPlacement] = useState<UploadPlacement>('feed')
  const [accountIds, setAccountIds] = useState<string[]>([])
  const [caption, setCaption] = useState('')
  const [publishTime, setPublishTime] = useState(defaultPublishTime)

  const isStory = placement === 'story'
  const mediaType = isStory ? 'story' : images.length > 1 ? 'carousel' : 'image'

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setFormError(null)
    if (images.length === 0) return setFormError('Pilih minimal satu gambar.')
    if (accountIds.length === 0) return setFormError('Centang minimal satu akun tujuan.')
    if (publishTime.later && !publishTime.at) return setFormError('Isi waktu tayang.')
    upload.mutate(
      {
        company_id: branchId,
        placement,
        images: images.map((image) => image.file),
        account_ids: accountIds,
        caption: isStory ? '' : caption.trim(),
        publish_at: publishTimeIso(publishTime),
      },
      {
        onSuccess: ({ data }) => onUploaded(data, publishTime.later),
        onError: (error) => setFormError(getApiErrorMessage(error, 'Konten gagal diunggah. Silakan coba lagi.')),
      },
    )
  }

  return (
    <FormDrawer
      open={open}
      onClose={() => !upload.isPending && onClose()}
      title="Unggah Konten"
      width={560}
      onSubmit={submit}
      submitLabel={upload.isPending ? 'Mengunggah...' : publishTime.later ? 'Jadwalkan' : 'Posting Sekarang'}
      isSaving={upload.isPending}
    >
      <FormErrorMessage message={formError} />

      <div className="flex w-full flex-col gap-2">
        <FieldLabel required>Tayang Sebagai</FieldLabel>
        <RadioCards options={PLACEMENTS} value={placement} onChange={setPlacement} />
      </div>

      <div className="flex w-full flex-col gap-2">
        <FieldLabel
          required
          hint={
            isStory
              ? `Maksimal ${MAX_UPLOAD_IMAGES} gambar, tayang berurutan. Paling pas 1080 × 1920; ukuran lain tetap utuh dengan latar blur.`
              : `Maksimal ${MAX_UPLOAD_IMAGES} gambar, urutannya seperti di bawah. Ukuran semua slide mengikuti gambar pertama; paling pas 1080 × 1350.`
          }
        >
          Gambar
        </FieldLabel>
        <UploadImagesField images={images} isStory={isStory} onAdd={add} onRemove={remove} onMove={move} />
      </div>

      <div className="flex w-full flex-col gap-2">
        <FieldLabel required hint="Akun Otomatis langsung diposting saat jam tayang; akun Manual kamu unggah sendiri dari Jadwal Tayang.">
          Akun Tujuan
        </FieldLabel>
        {socialAccounts.isLoading ? (
          <p className="text-xs text-[#8f99a7]">Memuat akun...</p>
        ) : (
          <AccountPicker accounts={socialAccounts.data?.data ?? []} value={accountIds} onChange={setAccountIds} mediaType={mediaType} />
        )}
      </div>

      {!isStory && (
        <div className="flex w-full flex-col gap-2">
          <FieldLabel hint={`Opsional. ${caption.length}/${MAX_CAPTION}`}>Caption</FieldLabel>
          <TextField
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            placeholder="Tulis caption dan hashtag"
            multiline
            minRows={4}
            slotProps={{ htmlInput: { maxLength: MAX_CAPTION, 'aria-label': 'Caption' } }}
            sx={dialogInputSx}
            fullWidth
          />
        </div>
      )}

      <PublishTimeField value={publishTime} onChange={setPublishTime} nowLabel="Sekarang" />
    </FormDrawer>
  )
}
