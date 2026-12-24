import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { X } from 'lucide-react'
import { useState } from 'react'
import { useMarketingBriefs } from '../../api/marketingBrief'
import { useContentCategories, useGenerateContent } from '../../api/marketingContents'
import { useSocialAccounts } from '../../api/socialAccount'
import { getApiErrorMessage } from '../../lib/apiError'
import type { MarketingAsset, MarketingContent } from '../../pages/pemasaran/types'
import FieldLabel from '../global/FieldLabel'
import { dialogInputSx } from '../global/inputStyles'
import { MAX_REFERENCES } from './ReferencePickerDialog'
import { DEFAULT_MEDIA_CHOICE, mediaChoicePayload } from './mediaChoice'
import { AccountPicker, CategoryField, ChipButton, MediaTypeField, ReferencesField, type CategoryValue } from './PublishFields'
import MenuLink from '../global/MenuLink'

/** "YYYY-MM-DDTHH:MM" in WIB, the value a datetime-local input shows */
const wibInputValue = (at: Date) => new Date(at.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 16)

type ContentFormDrawerProps = {
  branchId: string
  open: boolean
  onClose: () => void
  onQueued: (contents: MarketingContent[]) => void
}

/**
 * Buat Konten without a schedule (give it a new key each time it opens, so the form starts empty): brief, the
 * accounts ALLOWED to post it, caption category, an optional request, style references, and when it goes out.
 * One content is made per platform; automatic accounts post it, manual accounts wait for approval.
 */
export default function ContentFormDrawer({ branchId, open, onClose, onQueued }: ContentFormDrawerProps) {
  const briefs = useMarketingBriefs({ company_id: branchId, limit: 100 })
  const socialAccounts = useSocialAccounts({ company_id: branchId, limit: 100 })
  const categories = useContentCategories(branchId)
  const generate = useGenerateContent()

  const activeBriefs = (briefs.data?.data ?? []).filter((brief) => brief.is_active)
  const accountList = socialAccounts.data?.data ?? []
  const categoryList = (categories.data?.data ?? []).filter((category) => category.active)
  const canTypeCategory = categories.data?.can_manage ?? false

  // empty = the first active brief (a sensible first choice once the list is loaded)
  const [pickedBriefId, setBriefId] = useState('')
  const [accountIds, setAccountIds] = useState<string[]>([])
  const [category, setCategory] = useState<CategoryValue | null>(null)
  const [prompt, setPrompt] = useState('')
  const [media, setMedia] = useState(DEFAULT_MEDIA_CHOICE)
  const [references, setReferences] = useState<MarketingAsset[]>([])
  const [publishLater, setPublishLater] = useState(false)
  const [publishAt, setPublishAt] = useState(() => wibInputValue(new Date(Date.now() + 60 * 60 * 1000)))
  const [formError, setFormError] = useState<string | null>(null)

  const briefId = pickedBriefId || activeBriefs[0]?.id || ''
  const selectedBrief = activeBriefs.find((brief) => brief.id === briefId)
  const missingColors = selectedBrief !== undefined && selectedBrief.brand_colors.length === 0

  const submit = () => {
    setFormError(null)
    if (!briefId) return setFormError('Pilih brief dulu.')
    if (accountIds.length === 0) return setFormError('Centang minimal satu akun yang boleh mengunggah konten ini.')
    if (!category) return setFormError('Pilih atau ketik kategori.')
    if (publishLater && !publishAt) return setFormError('Isi waktu tayang.')

    generate.mutate(
      {
        brief_id: briefId,
        account_ids: accountIds,
        ...('id' in category ? { category_id: category.id } : { category_name: category.inputValue }),
        prompt: prompt.trim(),
        reference_asset_ids: references.map((asset) => asset.id),
        // the input is WIB wall time
        publish_at: publishLater ? new Date(`${publishAt}:00+07:00`).toISOString() : null,
        ...mediaChoicePayload(media),
      },
      {
        onSuccess: ({ data }) => onQueued(data),
        onError: (error) => setFormError(getApiErrorMessage(error, 'Konten gagal dibuat. Silakan coba lagi.')),
      },
    )
  }

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={generate.isPending ? undefined : onClose}
      slotProps={{
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.4)' } },
        paper: { sx: { width: '560px', maxWidth: '100vw', boxShadow: '-8px 0px 32px 0px rgba(16, 24, 40, 0.16)' } },
      }}
    >
      <div className="flex h-full w-full flex-col bg-white">
        <div className="flex w-full shrink-0 items-center border-b border-[#e7e9ed] px-4 sm:px-6 py-[18px]">
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="text-base leading-[1.4] font-semibold text-[#20242d]">Buat Konten dengan AI</p>
            <p className="text-xs leading-[1.4] text-[#8f99a7]">Sekali buat, tanpa jadwal. Satu konten per platform dari akun yang dipilih</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={generate.isPending}
            aria-label="Tutup buat konten"
            className="flex size-5 shrink-0 items-center justify-center text-[#6a7789]"
          >
            <X size={20} strokeWidth={1} absoluteStrokeWidth />
          </button>
        </div>

        <div className="flex min-h-0 w-full flex-1 flex-col gap-5 overflow-y-auto p-4 sm:p-6 [&>*]:shrink-0">
          {formError && <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">{formError}</p>}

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
            {missingColors && <p className="text-xs text-[#a65e00]">Brief ini belum punya Warna Brand. Isi dulu di <MenuLink menu="Brief & Aset" />.</p>}
          </div>

          <div className="flex w-full flex-col gap-2">
            <FieldLabel
              required
              hint="Hanya akun yang dicentang yang boleh mengunggah konten ini. Akun Otomatis langsung diposting; akun Manual menunggu kamu setujui."
            >
              Akun yang Boleh Upload
            </FieldLabel>
            {socialAccounts.isLoading ? (
              <p className="text-xs text-[#8f99a7]">Memuat akun...</p>
            ) : (
              <AccountPicker accounts={accountList} value={accountIds} onChange={setAccountIds} />
            )}
          </div>

          <div className="flex w-full flex-col gap-2">
            <FieldLabel required>Jenis Konten</FieldLabel>
            <MediaTypeField value={media} onChange={setMedia} />
          </div>

          <div className="flex w-full flex-col gap-2">
            <FieldLabel required hint="Jam dalam WIB.">
              Waktu Tayang
            </FieldLabel>
            <div className="flex w-full flex-wrap gap-2">
              <ChipButton selected={!publishLater} onClick={() => setPublishLater(false)}>
                Segera setelah jadi
              </ChipButton>
              <ChipButton selected={publishLater} onClick={() => setPublishLater(true)}>
                Pilih waktu
              </ChipButton>
            </div>
            {publishLater && (
              <TextField
                type="datetime-local"
                value={publishAt}
                onChange={(event) => setPublishAt(event.target.value)}
                sx={{ ...dialogInputSx, maxWidth: '260px' }}
                aria-label="Waktu tayang"
              />
            )}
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
            <FieldLabel hint="Opsional. Isi pesan, produk, atau promo yang ingin ditampilkan; kosongkan supaya AI memilih idenya.">Perintah untuk AI</FieldLabel>
            <TextField
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Mis. Promo beli 2 gratis 1 sampai 31 Desember"
              multiline
              minRows={3}
              slotProps={{ htmlInput: { maxLength: 2000 } }}
              sx={dialogInputSx}
              fullWidth
            />
          </div>

          <div className="flex w-full flex-col gap-2">
            <FieldLabel hint={`Opsional, maksimal ${MAX_REFERENCES}. AI meniru gaya editingnya, warnanya tetap warna brand.`}>Referensi Gaya</FieldLabel>
            <ReferencesField branchId={branchId} value={references} onChange={setReferences} />
          </div>
        </div>

        <div className="flex w-full shrink-0 items-center justify-end gap-3 border-t border-[#e7e9ed] px-4 sm:px-6 py-4 [&>*]:flex-1 sm:[&>*]:flex-none">
          <Button
            type="button"
            variant="outlined"
            onClick={onClose}
            disabled={generate.isPending}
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
            disabled={generate.isPending || missingColors}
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
            {generate.isPending ? 'Mengirim...' : 'Buat Konten'}
          </Button>
        </div>
      </div>
    </Drawer>
  )
}
