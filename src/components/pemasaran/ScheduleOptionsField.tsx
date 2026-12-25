import Switch from '@mui/material/Switch'
import type { ContentMediaType, ScheduleRepeatType } from '../../pages/pemasaran/types'

export type ScheduleOptions = {
  prepareWeekly: boolean
  withStory: boolean
  facebookSingleImage: boolean
}

type ScheduleOptionsFieldProps = {
  value: ScheduleOptions
  onChange: (value: ScheduleOptions) => void
  mediaType: ContentMediaType
  repeatType: ScheduleRepeatType
  postsToFacebook: boolean
}

type OptionKey = keyof ScheduleOptions

const TEXTS: Record<OptionKey, { title: string; hint: string }> = {
  prepareWeekly: {
    title: 'Siapkan seminggu tiap Sabtu',
    hint: 'Setiap Sabtu AI membuat semua konten Senin sampai Minggu berikutnya, jadi sempat kamu cek. Kalau mati, konten dibuat menjelang jam tayang.',
  },
  withStory: {
    title: 'Sekalian Story',
    hint: 'Story dengan topik yang sama tayang 30 menit setelah postingan, di akun Instagram dan Facebook.',
  },
  facebookSingleImage: {
    title: 'Facebook cukup 1 gambar',
    hint: 'Slide hanya untuk Instagram. Facebook memakai satu gambar supaya galeri Halaman tidak penuh.',
  },
}

/** Extras of a schedule that keeps posting: the weekly batch, a Story after each post, one image on Facebook */
export default function ScheduleOptionsField({ value, onChange, mediaType, repeatType, postsToFacebook }: ScheduleOptionsFieldProps) {
  const isShown: Record<OptionKey, boolean> = {
    prepareWeekly: repeatType !== 'once',
    withStory: mediaType !== 'story',
    facebookSingleImage: mediaType === 'carousel' && postsToFacebook,
  }
  const shown = (Object.keys(TEXTS) as OptionKey[]).filter((key) => isShown[key])
  if (shown.length === 0) return null

  return (
    <div className="flex w-full flex-col divide-y divide-[#ebedf1] rounded-xl border border-[#ebedf1]">
      {shown.map((key) => (
        <label key={key} className="flex w-full cursor-pointer items-start gap-3 px-4 py-3">
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-sm font-medium text-[#20242d]">{TEXTS[key].title}</span>
            <span className="text-xs leading-[1.5] text-[#8f99a7]">{TEXTS[key].hint}</span>
          </span>
          <Switch checked={value[key]} onChange={(event) => onChange({ ...value, [key]: event.target.checked })} />
        </label>
      ))}
    </div>
  )
}
