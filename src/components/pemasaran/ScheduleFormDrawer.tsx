import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import MenuItem from '@mui/material/MenuItem'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useMarketingBriefs } from '../../api/marketingBrief'
import { useContentCategories } from '../../api/marketingContents'
import { useSaveMarketingSchedule } from '../../api/marketingSchedules'
import { useSocialAccounts } from '../../api/socialAccount'
import { getApiErrorMessage } from '../../lib/apiError'
import {
  SCHEDULE_REPEAT_TYPES,
  VIDEO_DURATIONS,
  WEEK_DAYS,
  type ContentCategory,
  type MarketingAsset,
  type MarketingSchedule,
  type ScheduleRepeatType,
} from '../../pages/pemasaran/types'
import FieldLabel from '../global/FieldLabel'
import { dialogInputSx } from '../global/inputStyles'
import { MAX_REFERENCES } from './ReferencePickerDialog'
import { DEFAULT_MEDIA_CHOICE, mediaChoicePayload } from './mediaChoice'
import MediaTypeField from './MediaTypeField'
import { AccountPicker, CategoryField, ChipButton, ReferencesField, type CategoryValue } from './PublishFields'
import MenuLink from '../global/MenuLink'

const MAX_TIMES = 6

/** today in WIB (YYYY-MM-DD), the time zone publish times are written in */
const todayWib = () => new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10)

export type ScheduleFormTarget = { mode: 'create' } | { mode: 'edit'; schedule: MarketingSchedule }

type ScheduleFormDrawerProps = {
  branchId: string
  /** give the drawer a new key each time it opens, so the form starts from this target */
  target: ScheduleFormTarget | null
  onClose: () => void
  onSaved: (schedule: MarketingSchedule, isNew: boolean) => void
}

/**
 * Publishing schedule: which brief, which accounts are ALLOWED to post it, when (WIB), the caption category,
 * an optional theme and style references. Before each publish time Luma makes one AI content per platform
 * and posts it to the chosen accounts, after approval unless approval is turned off.
 */
export default function ScheduleFormDrawer({ branchId, target, onClose, onSaved }: ScheduleFormDrawerProps) {
  const editing = target?.mode === 'edit' ? target.schedule : null
  const briefs = useMarketingBriefs({ company_id: branchId, limit: 100 })
  const socialAccounts = useSocialAccounts({ company_id: branchId, limit: 100 })
  const categories = useContentCategories(branchId)
  const save = useSaveMarketingSchedule()

  const activeBriefs = (briefs.data?.data ?? []).filter((brief) => brief.is_active || brief.id === editing?.brief_id)
  const accountList = socialAccounts.data?.data ?? []
  const categoryList = (categories.data?.data ?? []).filter((category) => category.active || category.id === editing?.category_id)
  const canTypeCategory = categories.data?.can_manage ?? false

  const [name, setName] = useState(editing?.name ?? '')
  // empty = the first active brief (a sensible first choice once the list is loaded)
  const [pickedBriefId, setBriefId] = useState(editing?.brief_id ?? '')
  const [accountIds, setAccountIds] = useState<string[]>(editing?.accounts.map((row) => row.social_account_id) ?? [])
  const [repeatType, setRepeatType] = useState<ScheduleRepeatType>(editing?.repeat_type ?? 'weekly')
  const [days, setDays] = useState<number[]>(editing?.days_of_week ?? [1, 3, 5])
  const [times, setTimes] = useState<string[]>(editing?.publish_times ?? ['19:00'])
  const [startDate, setStartDate] = useState(editing?.start_date ?? todayWib())
  const [endDate, setEndDate] = useState(editing?.end_date ?? '')
  const [category, setCategory] = useState<CategoryValue | null>((editing?.category as ContentCategory | null) ?? null)
  const [theme, setTheme] = useState(editing?.theme ?? '')
  const [media, setMedia] = useState(
    editing
      ? {
          mediaType: editing.media_type,
          slideCount: editing.slide_count ?? DEFAULT_MEDIA_CHOICE.slideCount,
          // durasi lama di luar pilihan sekarang (30-60 detik) diganti bawaan
          duration: VIDEO_DURATIONS.includes(editing.duration_sec ?? 0) ? (editing.duration_sec as number) : DEFAULT_MEDIA_CHOICE.duration,
          storyTemplate: editing.story_template ?? DEFAULT_MEDIA_CHOICE.storyTemplate,
          withTextOverlay: editing.with_text_overlay,
          withMusic: editing.with_music,
        }
      : DEFAULT_MEDIA_CHOICE,
  )
  const [references, setReferences] = useState<MarketingAsset[]>(
    (editing?.references ?? []).map((row) => row.asset).filter((asset): asset is NonNullable<typeof asset> => asset !== null) as MarketingAsset[],
  )
  const [isActive, setIsActive] = useState(editing?.is_active ?? true)
  const [formError, setFormError] = useState<string | null>(null)

  const briefId = pickedBriefId || activeBriefs[0]?.id || ''
  const selectedBrief = activeBriefs.find((brief) => brief.id === briefId)
  const missingColors = selectedBrief !== undefined && selectedBrief.brand_colors.length === 0

  const submit = () => {
    setFormError(null)
    if (!name.trim()) return setFormError('Isi nama jadwal.')
    if (!briefId) return setFormError('Pilih brief dulu.')
    if (accountIds.length === 0) return setFormError('Centang minimal satu akun yang boleh menayangkan jadwal ini.')
    if (repeatType === 'weekly' && days.length === 0) return setFormError('Pilih minimal satu hari tayang.')
    if (times.some((time) => !time)) return setFormError('Isi semua jam tayang.')
    if (!category) return setFormError('Pilih atau ketik kategori.')

    save.mutate(
      {
        id: editing?.id,
        name: name.trim(),
        brief_id: briefId,
        ...('id' in category ? { category_id: category.id } : { category_name: category.inputValue }),
        theme: theme.trim(),
        ...mediaChoicePayload(media),
        repeat_type: repeatType,
        days_of_week: repeatType === 'weekly' ? days : [],
        publish_times: times,
        start_date: startDate,
        end_date: repeatType === 'once' || !endDate ? null : endDate,
        account_ids: accountIds,
        reference_asset_ids: references.map((asset) => asset.id),
        is_active: isActive,
      },
      {
        onSuccess: ({ data }) => onSaved(data, !editing),
        onError: (error) => setFormError(getApiErrorMessage(error, 'Jadwal gagal disimpan. Silakan coba lagi.')),
      },
    )
  }

  return (
    <Drawer
      anchor="right"
      open={target !== null}
      onClose={save.isPending ? undefined : onClose}
      slotProps={{
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.4)' } },
        paper: { sx: { width: '560px', maxWidth: '100vw', boxShadow: '-8px 0px 32px 0px rgba(16, 24, 40, 0.16)' } },
      }}
    >
      <div className="flex h-full w-full flex-col bg-white">
        <div className="flex w-full shrink-0 items-center border-b border-[#e7e9ed] px-4 sm:px-6 py-[18px]">
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="text-base leading-[1.4] font-semibold text-[#20242d]">{editing ? 'Edit Jadwal Tayang' : 'Buat Jadwal Tayang'}</p>
            <p className="text-xs leading-[1.4] text-[#8f99a7]">AI membuat konten sebelum jam tayang, lalu Luma memostingnya ke akun yang dipilih</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={save.isPending}
            aria-label="Tutup form jadwal"
            className="flex size-5 shrink-0 items-center justify-center text-[#6a7789]"
          >
            <X size={20} strokeWidth={1} absoluteStrokeWidth />
          </button>
        </div>

        <div className="flex min-h-0 w-full flex-1 flex-col gap-5 overflow-y-auto p-4 sm:p-6 [&>*]:shrink-0">
          {formError && <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">{formError}</p>}

          <div className="flex w-full flex-col gap-2">
            <FieldLabel required>Nama Jadwal</FieldLabel>
            <TextField
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Mis. Promo Mingguan ASMI"
              slotProps={{ htmlInput: { maxLength: 150 } }}
              sx={dialogInputSx}
              fullWidth
            />
          </div>

          <div className="flex w-full flex-col gap-2">
            <FieldLabel required hint="Warna brand, foto produk, logo, dan catatan untuk AI diambil dari brief.">
              Brief
            </FieldLabel>
            <TextField select value={briefId} onChange={(event) => setBriefId(event.target.value)} sx={dialogInputSx} fullWidth>
              {activeBriefs.length === 0 && (
                <MenuItem value="" disabled>
                  Belum ada brief aktif
                </MenuItem>
              )}
              {activeBriefs.map((brief) => (
                <MenuItem key={brief.id} value={brief.id}>
                  {brief.brand_name}
                </MenuItem>
              ))}
            </TextField>
            {missingColors && (
              <p className="text-xs text-[#a65e00]">Brief ini belum punya Warna Brand. Isi dulu di <MenuLink menu="Brief & Aset" />.</p>
            )}
          </div>

          <div className="flex w-full flex-col gap-2">
            <FieldLabel
              required
              hint="Hanya akun yang dicentang yang boleh menayangkan jadwal ini. Akun Otomatis langsung diposting; akun Manual menunggu kamu setujui. Atur di menu Akun Sosial Media."
            >
              Akun yang Boleh Tayang
            </FieldLabel>
            {socialAccounts.isLoading ? (
              <p className="text-xs text-[#8f99a7]">Memuat akun...</p>
            ) : (
              <AccountPicker accounts={accountList} value={accountIds} onChange={setAccountIds} mediaType={media.mediaType} />
            )}
          </div>

          <div className="flex w-full flex-col gap-2">
            <FieldLabel required hint="Berlaku untuk setiap konten yang dibuat jadwal ini.">
              Jenis Konten
            </FieldLabel>
            <MediaTypeField value={media} onChange={setMedia} />
          </div>

          <div className="flex w-full flex-col gap-2">
            <FieldLabel required hint="Jam dalam WIB.">
              Waktu Tayang
            </FieldLabel>
            <div className="flex w-full flex-wrap gap-2">
              {(Object.keys(SCHEDULE_REPEAT_TYPES) as ScheduleRepeatType[]).map((type) => (
                <ChipButton key={type} selected={repeatType === type} onClick={() => setRepeatType(type)}>
                  {SCHEDULE_REPEAT_TYPES[type]}
                </ChipButton>
              ))}
            </div>
            {repeatType === 'weekly' && (
              <div className="flex w-full flex-wrap gap-2">
                {WEEK_DAYS.map((day) => (
                  <ChipButton
                    key={day.value}
                    selected={days.includes(day.value)}
                    onClick={() => setDays((current) => (current.includes(day.value) ? current.filter((value) => value !== day.value) : [...current, day.value]))}
                  >
                    {day.label}
                  </ChipButton>
                ))}
              </div>
            )}
            <div className="flex w-full flex-wrap items-center gap-2">
              {times.map((time, index) => (
                <div key={index} className="flex items-center gap-1">
                  <TextField
                    type="time"
                    value={time}
                    onChange={(event) => setTimes((current) => current.map((value, i) => (i === index ? event.target.value : value)))}
                    sx={{ ...dialogInputSx, width: '130px' }}
                    aria-label={`Jam tayang ${index + 1}`}
                  />
                  {times.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setTimes((current) => current.filter((_, i) => i !== index))}
                      aria-label={`Hapus jam ${time}`}
                      className="flex size-7 items-center justify-center rounded-lg text-[#6a7789] hover:bg-[#f5f6f7]"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
              {times.length < MAX_TIMES && (
                <button
                  type="button"
                  onClick={() => setTimes((current) => [...current, '12:00'])}
                  className="flex h-10 items-center gap-1 rounded-lg border border-dashed border-[#c7c9ce] px-3 text-sm text-[#4e5bd6] hover:bg-[#f7f8fc]"
                >
                  <Plus size={14} /> Jam
                </button>
              )}
            </div>
            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-[#6a7789]">{repeatType === 'once' ? 'Tanggal' : 'Mulai'}</span>
                <TextField type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} sx={dialogInputSx} fullWidth />
              </div>
              {repeatType !== 'once' && (
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-[#6a7789]">Selesai (opsional)</span>
                  <TextField type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} sx={dialogInputSx} fullWidth />
                </div>
              )}
            </div>
          </div>

          <div className="flex w-full flex-col gap-2">
            <FieldLabel
              required
              hint={canTypeCategory ? 'Pilih, atau ketik kategori baru: otomatis tersimpan. Mengatur gaya bahasa caption.' : 'Mengatur gaya bahasa caption, tidak memengaruhi gambar.'}
            >
              Kategori
            </FieldLabel>
            <CategoryField value={category} onChange={setCategory} options={categoryList} canType={canTypeCategory} />
          </div>

          <div className="flex w-full flex-col gap-2">
            <FieldLabel hint="Opsional. Kosongkan supaya AI memilih ide baru setiap tayang (tidak mengulang ide sebelumnya).">Tema / Arahan</FieldLabel>
            <TextField
              value={theme}
              onChange={(event) => setTheme(event.target.value)}
              placeholder="Mis. Promo beli 2 gratis 1 sampai 31 Desember"
              multiline
              minRows={3}
              slotProps={{ htmlInput: { maxLength: 1000 } }}
              sx={dialogInputSx}
              fullWidth
            />
          </div>

          <div className="flex w-full flex-col gap-2">
            <FieldLabel hint={`Opsional, maksimal ${MAX_REFERENCES}. AI meniru gaya editingnya, warnanya tetap warna brand.`}>Referensi Gaya</FieldLabel>
            <ReferencesField branchId={branchId} value={references} onChange={setReferences} />
          </div>

          <div className="flex w-full items-start gap-3 rounded-xl border border-[#ebedf1] px-4 py-3">
            <div className="flex flex-1 flex-col gap-0.5">
              <p className="text-sm font-medium text-[#20242d]">Aktifkan Jadwal</p>
              <p className="text-xs leading-[1.5] text-[#8f99a7]">Jadwal nonaktif tetap tersimpan, tapi tidak membuat konten.</p>
            </div>
            <Switch checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
          </div>
        </div>

        <div className="flex w-full shrink-0 items-center justify-end gap-3 border-t border-[#e7e9ed] px-4 sm:px-6 py-4 [&>*]:flex-1 sm:[&>*]:flex-none">
          <Button
            type="button"
            variant="outlined"
            onClick={onClose}
            disabled={save.isPending}
            sx={{
              height: '36px',
              px: '16px',
              textTransform: 'none',
              borderRadius: '8px',
              borderColor: '#4e5bd6',
              color: '#4e5bd6',
              fontWeight: 600,
              '&:hover': { borderColor: '#4e5bd6', backgroundColor: '#f7f8fc' },
            }}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="contained"
            onClick={submit}
            disabled={save.isPending || missingColors}
            sx={{
              height: '36px',
              px: '16px',
              bgcolor: '#4e5bd6',
              textTransform: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              boxShadow: 'none',
              '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
            }}
          >
            {save.isPending ? 'Menyimpan...' : 'Simpan Jadwal'}
          </Button>
        </div>
      </div>

    </Drawer>
  )
}
