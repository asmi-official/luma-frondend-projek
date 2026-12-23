import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import { Check, ImagePlus, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import {
  STORY_TEMPLATES,
  VIDEO_DURATIONS,
  type StoryTemplate,
  type ContentCategory,
  type MarketingAsset,
  type SocialAccount,
  postsAutomatically,
} from '../../pages/pemasaran/types'
import AssetThumb from './AssetThumb'
import { dialogInputSx } from './formStyles'
import ReferencePickerDialog, { MAX_REFERENCES } from './ReferencePickerDialog'
import type { MediaChoice } from './mediaChoice'

/**
 * Fields shared by the publishing forms (Jadwal Tayang and Buat Konten): the accounts allowed to post, the caption
 * category, and the style references.
 */

/** A category picked from the list, or a new name typed in (saved as a category of the business) */
export type CategoryValue = ContentCategory | { inputValue: string; value_param: string }

const filterCategories = createFilterOptions<CategoryValue>()

export function FieldLabel({ children, hint, required = false }: { children: ReactNode; hint?: string; required?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <label className="text-sm leading-[1.4] font-medium text-[#20242d]">
        {children} {required && <span className="text-xs text-[#a72131]">*</span>}
      </label>
      {hint && <p className="text-xs leading-[1.4] text-[#8f99a7]">{hint}</p>}
    </div>
  )
}

export function ChipButton({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-lg border px-3 py-1.5 text-sm ${
        selected ? 'border-[#4e5bd6] bg-[#f6f7fe] font-medium text-[#4e5bd6]' : 'border-[#e9e9ea] text-[#20242d] hover:border-[#c7c9ce]'
      }`}
    >
      {children}
    </button>
  )
}

/** what happens when this account's publish time comes (follows its Cara Tayang), shown under its name */
const accountNote = (account: SocialAccount): { text: string; tone: 'muted' | 'warn' } | null => {
  if (!account.is_active) return { text: 'Akun dinonaktifkan', tone: 'muted' }
  if (!postsAutomatically(account)) return { text: 'Manual: konten kamu setujui dulu, lalu diunggah sendiri', tone: 'muted' }
  if (account.status !== 'connected') return { text: 'Perlu dihubungkan ulang, posting akan gagal', tone: 'warn' }
  if (account.platform?.value_param.toLowerCase() === 'tiktok') return { text: 'Otomatis: diposting sebagai video pendek', tone: 'muted' }
  return { text: 'Otomatis: langsung diposting', tone: 'muted' }
}

/** Accounts allowed to post, grouped by platform; inactive ones are shown but cannot be ticked */
export function AccountPicker({ accounts, value, onChange }: { accounts: SocialAccount[]; value: string[]; onChange: (ids: string[]) => void }) {
  const groups = new Map<string, SocialAccount[]>()
  for (const account of accounts) {
    const platform = account.platform?.value_param ?? 'Lainnya'
    groups.set(platform, [...(groups.get(platform) ?? []), account])
  }
  if (accounts.length === 0) {
    return <p className="text-xs text-[#a65e00]">Belum ada akun sosial media. Tambahkan dulu di menu Akun Sosial Media.</p>
  }

  return (
    <div className="flex w-full flex-col gap-3">
      {[...groups].map(([platform, items]) => (
        <div key={platform} className="flex w-full flex-col gap-1.5">
          <p className="text-xs font-medium tracking-wide text-[#8f99a7] uppercase">{platform}</p>
          {items.map((account) => {
            const checked = value.includes(account.id)
            const note = accountNote(account)
            return (
              <button
                key={account.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                disabled={!account.is_active}
                onClick={() => onChange(checked ? value.filter((id) => id !== account.id) : [...value, account.id])}
                className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left disabled:cursor-not-allowed disabled:opacity-50 ${
                  checked ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#e9e9ea] hover:border-[#c7c9ce]'
                }`}
              >
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-md border ${checked ? 'border-[#4e5bd6] bg-[#4e5bd6] text-white' : 'border-[#c7c9ce]'}`}
                >
                  {checked && <Check size={14} />}
                </span>
                {account.avatar_url ? (
                  <img src={account.avatar_url} alt="" className="size-8 shrink-0 rounded-full object-cover" />
                ) : (
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#edeffb] text-xs font-semibold text-[#4e5bd6]">
                    {account.account_name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium text-[#20242d]">{account.account_name}</span>
                  {account.username && <span className="truncate text-xs text-[#8f99a7]">@{account.username}</span>}
                  {note && <span className={`text-xs ${note.tone === 'warn' ? 'text-[#a65e00]' : 'text-[#8f99a7]'}`}>{note.text}</span>}
                </span>
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/** Pick a category from the list, or type a new one when allowed (saved as a category of the business) */
export function CategoryField({
  value,
  onChange,
  options,
  canType,
}: {
  value: CategoryValue | null
  onChange: (value: CategoryValue | null) => void
  options: ContentCategory[]
  canType: boolean
}) {
  return (
    <Autocomplete<CategoryValue, false, false, boolean>
      value={value}
      onChange={(_, picked) => onChange(typeof picked === 'string' ? { inputValue: picked.trim(), value_param: picked.trim() } : picked)}
      options={options}
      freeSolo={canType}
      selectOnFocus
      clearOnBlur
      handleHomeEndKeys
      filterOptions={(list, params) => {
        const filtered = filterCategories(list, params)
        const typed = params.inputValue.trim()
        const exists = list.some((option) => option.value_param.toLowerCase() === typed.toLowerCase())
        if (canType && typed && !exists) filtered.push({ inputValue: typed, value_param: `Tambah "${typed}"` })
        return filtered
      }}
      getOptionLabel={(option) => (typeof option === 'string' ? option : 'inputValue' in option ? option.inputValue : option.value_param)}
      isOptionEqualToValue={(option, selected) => typeof selected !== 'string' && 'id' in option && 'id' in selected && option.id === selected.id}
      renderOption={(props, option) => {
        const { key, ...rest } = props as typeof props & { key: string }
        return (
          <li key={key} {...rest}>
            <div className="flex flex-col">
              <span className="text-sm text-[#20242d]">{option.value_param}</span>
              {'id' in option && option.description && <span className="text-xs text-[#8f99a7]">{option.description}</span>}
            </div>
          </li>
        )
      }}
      noOptionsText="Kategori tidak ditemukan"
      renderInput={(params) => <TextField {...params} placeholder={canType ? 'Pilih atau ketik kategori' : 'Pilih kategori'} sx={dialogInputSx} />}
    />
  )
}

/** Up to MAX_REFERENCES Pustaka Aset items whose editing style the AI copies (colors stay the brand's) */
export function ReferencesField({
  branchId,
  value,
  onChange,
}: {
  branchId: string
  value: MarketingAsset[]
  onChange: (assets: MarketingAsset[]) => void
}) {
  const [pickerOpen, setPickerOpen] = useState(false)
  return (
    <>
      <div className="flex w-full flex-wrap gap-2">
        {value.map((asset) => (
          <div key={asset.id} className="relative">
            <AssetThumb asset={asset} className="size-20 rounded-xl border border-[#ebedf1]" />
            <button
              type="button"
              onClick={() => onChange(value.filter((item) => item.id !== asset.id))}
              aria-label={`Hapus referensi ${asset.name}`}
              className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-[#20242d] text-white"
            >
              <X size={12} />
            </button>
          </div>
        ))}
        {value.length < MAX_REFERENCES && (
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="flex size-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#c7c9ce] text-xs text-[#4e5bd6] hover:bg-[#f7f8fc]"
          >
            <ImagePlus size={18} /> Pilih
          </button>
        )}
      </div>
      {pickerOpen && (
        <ReferencePickerDialog
          branchId={branchId}
          open
          value={value}
          onClose={() => setPickerOpen(false)}
          onConfirm={(assets) => {
            onChange(assets)
            setPickerOpen(false)
          }}
        />
      )}
    </>
  )
}

/**
 * Image or video. A video is made of 10-second AI clips joined together (the last one shorter, e.g. 45 = 4 × 10 + 5),
 * following a story template, with each scene's on-screen text overlaid by Luma and an optional AI backsound.
 */
export function MediaTypeField({ value, onChange }: { value: MediaChoice; onChange: (value: MediaChoice) => void }) {
  // klip Veo ±10 detik; adegan terakhir sisanya (30 = 3 × 10, 45 = 4 × 10 + 5, 60 = 6 × 10)
  const clips = Math.ceil(value.duration / 10)
  const lastClip = value.duration - (clips - 1) * 10
  const set = (changes: Partial<MediaChoice>) => onChange({ ...value, ...changes })
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex w-full flex-wrap gap-2">
        <ChipButton selected={value.mediaType === 'image'} onClick={() => set({ mediaType: 'image' })}>
          Gambar
        </ChipButton>
        <ChipButton selected={value.mediaType === 'video'} onClick={() => set({ mediaType: 'video' })}>
          Video
        </ChipButton>
      </div>
      {value.mediaType === 'video' && (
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
          <label className="flex items-center gap-2 text-sm text-[#20242d]">
            <input
              type="checkbox"
              checked={value.withTextOverlay}
              onChange={(event) => set({ withTextOverlay: event.target.checked })}
              className="size-4 accent-[#4e5bd6]"
            />
            Tampilkan teks di layar (ditempel Luma di setiap adegan)
          </label>
          <label className="flex items-center gap-2 text-sm text-[#20242d]">
            <input
              type="checkbox"
              checked={value.withMusic}
              onChange={(event) => set({ withMusic: event.target.checked })}
              className="size-4 accent-[#4e5bd6]"
            />
            Pakai backsound (musik dibuat AI sesuai suasana cerita)
          </label>
          <p className="text-xs leading-[1.5] text-[#8f99a7]">
            {clips} adegan ({lastClip === 10 ? `${clips} × 10 detik` : `${clips - 1} × 10 detik + ${lastClip} detik`}), dibuat AI satu per satu lalu disambung. Ucapan tidak pernah dipotong, jadi durasi akhir bisa sedikit lebih panjang.
            {value.withMusic && ' Backsound mengecil saat ada ucapan dan bisa diatur per adegan (penuh, pelan, tanpa musik).'}
            Tiap adegan memakai 1 kuota video harian akun Gemini dan butuh 1–3 menit; bila kuota habis di tengah jalan, adegan yang sudah jadi
            disimpan dan bisa dilanjutkan. Format vertikal 9:16.
          </p>
        </>
      )}
    </div>
  )
}
