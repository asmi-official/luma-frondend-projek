import { STORY_TEMPLATES, VIDEO_DURATIONS, type ContentMediaType, type StoryTemplate } from '../../pages/pemasaran/types'
import { SLIDE_COUNTS, type MediaChoice } from './mediaChoice'
import { ChipButton } from './PublishFields'

const MEDIA_TYPES: { value: ContentMediaType; label: string }[] = [
  { value: 'image', label: 'Gambar' },
  { value: 'carousel', label: 'Slide' },
  { value: 'story', label: 'Story' },
  { value: 'video', label: 'Video' },
]

type OptionsProps = { value: MediaChoice; set: (changes: Partial<MediaChoice>) => void }

function CheckOption({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-2 text-sm text-[#20242d]">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="size-4 accent-[#4e5bd6]" />
      {label}
    </label>
  )
}

/**
 * A video is made of 10-second AI clips joined together (the last one shorter, e.g. 45 = 4 × 10 + 5), following a
 * story template, with each scene's on-screen text overlaid by Luma and an optional AI backsound.
 */
function VideoOptions({ value, set }: OptionsProps) {
  const clips = Math.ceil(value.duration / 10)
  const lastClip = value.duration - (clips - 1) * 10
  return (
    <>
      <div className="flex w-full flex-wrap gap-2">
        {(Object.keys(STORY_TEMPLATES) as StoryTemplate[]).map((template) => (
          <ChipButton key={template} selected={value.storyTemplate === template} onClick={() => set({ storyTemplate: template })}>
            {STORY_TEMPLATES[template].label}
          </ChipButton>
        ))}
      </div>
      <p className="text-xs leading-[1.5] text-[#8f99a7]">{STORY_TEMPLATES[value.storyTemplate].hint}</p>
      <div className="flex w-full flex-wrap gap-2">
        {VIDEO_DURATIONS.map((seconds) => (
          <ChipButton key={seconds} selected={value.duration === seconds} onClick={() => set({ duration: seconds })}>
            {seconds} detik
          </ChipButton>
        ))}
      </div>
      <CheckOption
        checked={value.withTextOverlay}
        onChange={(withTextOverlay) => set({ withTextOverlay })}
        label="Tampilkan teks di layar (ditempel Luma di setiap adegan)"
      />
      <CheckOption checked={value.withMusic} onChange={(withMusic) => set({ withMusic })} label="Pakai backsound (musik dibuat AI sesuai suasana cerita)" />
      <p className="text-xs leading-[1.5] text-[#8f99a7]">
        {clips} adegan ({lastClip === 10 ? `${clips} × 10 detik` : `${clips - 1} × 10 detik + ${lastClip} detik`}), dibuat AI satu per satu lalu disambung. Ucapan tidak pernah dipotong, jadi durasi akhir bisa sedikit lebih panjang.
        {value.withMusic && ' Backsound mengecil saat ada ucapan dan bisa diatur per adegan (penuh, pelan, tanpa musik).'}
        Tiap adegan memakai 1 kuota video harian akun Gemini dan butuh 1–3 menit; bila kuota habis di tengah jalan, adegan yang sudah jadi
        disimpan dan bisa dilanjutkan. Format vertikal 9:16.
      </p>
    </>
  )
}

function SlideOptions({ value, set }: OptionsProps) {
  return (
    <>
      <div className="flex w-full flex-wrap gap-2">
        {SLIDE_COUNTS.map((count) => (
          <ChipButton key={count} selected={value.slideCount === count} onClick={() => set({ slideCount: count })}>
            {count} slide
          </ChipButton>
        ))}
      </div>
      <p className="text-xs leading-[1.5] text-[#8f99a7]">
        Beberapa gambar yang digeser, ceritanya nyambung dari slide pertama sampai ajakan di slide terakhir. Tiap slide memakai minimal 1 kuota
        gambar AI; bila kuota habis di tengah jalan, slide yang sudah jadi disimpan dan bisa dilanjutkan. Untuk Instagram dan Facebook.
      </p>
    </>
  )
}

/** Image, slides (carousel), Story or video, with the options of the chosen one */
export default function MediaTypeField({ value, onChange }: { value: MediaChoice; onChange: (value: MediaChoice) => void }) {
  const set = (changes: Partial<MediaChoice>) => onChange({ ...value, ...changes })
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex w-full flex-wrap gap-2">
        {MEDIA_TYPES.map((type) => (
          <ChipButton key={type.value} selected={value.mediaType === type.value} onClick={() => set({ mediaType: type.value })}>
            {type.label}
          </ChipButton>
        ))}
      </div>
      {value.mediaType === 'carousel' && <SlideOptions value={value} set={set} />}
      {value.mediaType === 'story' && (
        <p className="text-xs leading-[1.5] text-[#8f99a7]">
          Satu gambar tegak 9:16 yang hilang setelah 24 jam, tanpa caption. Untuk Instagram dan Facebook.
        </p>
      )}
      {value.mediaType === 'video' && <VideoOptions value={value} set={set} />}
    </div>
  )
}
