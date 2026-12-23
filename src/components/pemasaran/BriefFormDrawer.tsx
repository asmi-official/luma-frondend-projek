import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import { Plus, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { isAxiosError } from 'axios'
import { Controller, useForm, type Path } from 'react-hook-form'
import { useSaveMarketingBrief, type MarketingBriefPayload } from '../../api/marketingBrief'
import type { MarketingBrief } from '../../pages/pemasaran/types'
import BriefAssetsField, { type DraftBriefAsset } from './BriefAssetsField'
import TagInput from './TagInput'

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i

type BriefFormValues = {
  brand_name: string
  description: string
  target_audience: string
  brand_colors: string[]
  hashtags: string[]
  notes: string
  is_active: boolean
}

const EMPTY_VALUES: BriefFormValues = {
  brand_name: '',
  description: '',
  target_audience: '',
  brand_colors: [],
  hashtags: [],
  notes: '',
  is_active: true,
}

const FORM_FIELDS: Path<BriefFormValues>[] = ['brand_name', 'description', 'target_audience', 'brand_colors', 'hashtags', 'notes']

const inputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    fontSize: '14px',
    color: '#20242d',
    backgroundColor: '#ffffff',
    '& fieldset': { borderColor: '#e9e9ea' },
    '&:hover fieldset': { borderColor: '#c7c9ce' },
    '&.Mui-focused fieldset': { borderColor: '#4e5bd6' },
  },
  '& .MuiOutlinedInput-input': { padding: '12px', lineHeight: 1.4, height: 'auto' },
  '& .MuiOutlinedInput-inputMultiline': { padding: 0 },
  '& .MuiOutlinedInput-multiline': { padding: '12px' },
  '& .MuiOutlinedInput-input::placeholder': { color: '#8f99a7', opacity: 1 },
  '& .MuiFormHelperText-root': { mx: 0 },
}

function FieldLabel({ children, required = false, hint }: { children: ReactNode; required?: boolean; hint?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <label className="flex items-center gap-1 text-sm leading-[1.4] font-medium text-[#20242d]">
        {children}
        {required && <span className="text-xs text-[#a72131]">*</span>}
      </label>
      {hint && <p className="text-xs leading-[1.4] text-[#8f99a7]">{hint}</p>}
    </div>
  )
}

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="flex w-full flex-col gap-4 border-t border-[#ebedf1] pt-5 first:border-t-0 first:pt-0">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-sm leading-[1.4] font-semibold text-[#20242d]">{title}</h3>
        <p className="text-xs leading-[1.4] text-[#8f99a7]">{description}</p>
      </div>
      {children}
    </section>
  )
}

function ColorList({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  const [draft, setDraft] = useState('#4e5bd6')
  return (
    <div className="flex w-full flex-wrap items-center gap-2">
      {value.map((color) => (
        <span key={color} className="flex items-center gap-1.5 rounded-lg border border-[#e9e9ea] py-1 pr-1 pl-1.5 text-xs text-[#20242d]">
          <span className="size-5 rounded-md border border-black/10" style={{ backgroundColor: color }} />
          {color}
          <button
            type="button"
            onClick={() => onChange(value.filter((item) => item !== color))}
            aria-label={`Hapus warna ${color}`}
            className="flex size-4 items-center justify-center rounded text-[#6a7789] hover:bg-[#f0f1f3]"
          >
            <X size={12} />
          </button>
        </span>
      ))}
      {value.length < 8 && (
        <span className="flex items-center gap-1 rounded-lg border border-dashed border-[#c7cbe8] py-1 pr-2 pl-1">
          <input
            type="color"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label="Pilih warna"
            className="size-6 cursor-pointer rounded border-none bg-transparent p-0"
          />
          <button
            type="button"
            onClick={() => HEX_COLOR.test(draft) && !value.includes(draft.toLowerCase()) && onChange([...value, draft.toLowerCase()])}
            className="flex items-center gap-0.5 text-xs font-medium text-[#4e5bd6]"
          >
            <Plus size={12} /> Tambah
          </button>
        </span>
      )}
    </div>
  )
}

const toDraftAssets = (brief: MarketingBrief | null): DraftBriefAsset[] =>
  (brief?.assets ?? []).map((asset) => ({
    key: asset.id,
    kind: asset.kind,
    name: asset.name ?? '',
    previewUrl: asset.file_url,
    savedId: asset.id,
    product_id: asset.product_id ?? undefined,
  }))

export type BriefFormTarget = { mode: 'create' } | { mode: 'edit'; brief: MarketingBrief }

type BriefFormDrawerProps = {
  branchId: string
  target: BriefFormTarget | null
  onClose: () => void
  onSaved: (brief: MarketingBrief, message: { title: string; description: string }) => void
}

/** Create or edit a brief with its assets; the assets are uploaded or removed when the brief is saved */
export default function BriefFormDrawer({ branchId, target, onClose, onSaved }: BriefFormDrawerProps) {
  const editingBrief = target?.mode === 'edit' ? target.brief : null
  const title = editingBrief ? 'Edit Brief' : 'Buat Brief'
  const { control, handleSubmit, reset, setError } = useForm<BriefFormValues>({ defaultValues: EMPTY_VALUES })
  const [assets, setAssets] = useState<DraftBriefAsset[]>([])
  const [formError, setFormError] = useState<string | null>(null)
  const save = useSaveMarketingBrief()

  useEffect(() => {
    if (!target) return
    const brief = target.mode === 'edit' ? target.brief : null
    reset(
      brief
        ? {
            brand_name: brief.brand_name,
            description: brief.description ?? '',
            target_audience: brief.target_audience ?? '',
            brand_colors: brief.brand_colors,
            hashtags: brief.hashtags,
            notes: brief.notes ?? '',
            is_active: brief.is_active,
          }
        : EMPTY_VALUES,
    )
    setAssets(toDraftAssets(brief))
    setFormError(null)
  }, [target, reset])

  const close = () => {
    for (const asset of assets) if (asset.file) URL.revokeObjectURL(asset.previewUrl)
    onClose()
  }

  const submit = (values: BriefFormValues) => {
    setFormError(null)
    const payload: MarketingBriefPayload = {
      brand_name: values.brand_name.trim(),
      description: values.description,
      target_audience: values.target_audience,
      brand_colors: values.brand_colors,
      hashtags: values.hashtags,
      notes: values.notes,
      is_active: values.is_active,
      company_id: branchId,
    }
    const keptIds = new Set(assets.map((asset) => asset.savedId).filter(Boolean))

    save.mutate(
      {
        id: editingBrief?.id,
        payload,
        newAssets: assets
          .filter((asset) => !asset.savedId)
          .map((asset) => ({ kind: asset.kind, name: asset.name, file: asset.file, product_id: asset.product_id })),
        removedAssetIds: (editingBrief?.assets ?? []).filter((asset) => !keptIds.has(asset.id)).map((asset) => asset.id),
      },
      {
        onSuccess: ({ brief, failedAssets }) => {
          close()
          onSaved(brief, {
            title: editingBrief ? 'Brief diperbarui' : 'Brief dibuat',
            description: failedAssets.length
              ? `Brief tersimpan, tapi ${failedAssets.length} aset gagal disimpan (${failedAssets.join(', ')}). Buka Edit untuk mencoba lagi.`
              : `${brief.brand_name} siap dipakai AI untuk membuat konten.`,
          })
        },
        onError: (error) => {
          if (!isAxiosError(error)) return setFormError('Brief gagal disimpan. Silakan coba lagi.')
          const data = error.response?.data as { message?: string; errors?: { field: string; message: string }[] } | undefined
          let shownInForm = false
          for (const fieldError of data?.errors ?? []) {
            if (FORM_FIELDS.includes(fieldError.field as Path<BriefFormValues>)) {
              setError(fieldError.field as Path<BriefFormValues>, { message: fieldError.message })
              shownInForm = true
            }
          }
          if (!shownInForm) setFormError(data?.errors?.[0]?.message ?? data?.message ?? 'Brief gagal disimpan. Silakan coba lagi.')
        },
      },
    )
  }

  const textField = (
    name: 'brand_name' | 'description' | 'target_audience' | 'notes',
    label: string,
    placeholder: string,
    options: { required?: boolean; multiline?: boolean; hint?: string } = {},
  ) => (
    <Controller
      control={control}
      name={name}
      rules={options.required ? { validate: (value) => value.trim() !== '' || `${label} wajib diisi` } : undefined}
      render={({ field, fieldState }) => (
        <div className="flex w-full flex-col gap-2">
          <FieldLabel required={options.required} hint={options.hint}>
            {label}
          </FieldLabel>
          <TextField
            {...field}
            placeholder={placeholder}
            multiline={options.multiline}
            minRows={options.multiline ? 3 : undefined}
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
            sx={inputSx}
            fullWidth
          />
        </div>
      )}
    />
  )

  const tagField = (
    name: 'hashtags',
    label: string,
    placeholder: string,
    hint?: string,
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="flex w-full flex-col gap-2">
          <FieldLabel hint={hint}>{label}</FieldLabel>
          <TagInput value={field.value} onChange={field.onChange} placeholder={placeholder} prefix={name === 'hashtags' ? '#' : undefined} />
          {fieldState.error && <p className="text-xs text-[#d32f2f]">{fieldState.error.message}</p>}
        </div>
      )}
    />
  )

  return (
    <Drawer
      anchor="right"
      open={target !== null}
      onClose={save.isPending ? undefined : close}
      slotProps={{
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.4)' } },
        paper: { sx: { width: '560px', maxWidth: '100vw', boxShadow: '-8px 0px 32px 0px rgba(16, 24, 40, 0.16)' } },
      }}
    >
      <form onSubmit={handleSubmit(submit)} className="flex h-full w-full flex-col items-start bg-white">
        <div className="flex w-full shrink-0 items-center border-b border-[#e7e9ed] px-4 sm:px-6 py-[18px]">
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="text-base leading-[1.4] font-semibold text-[#20242d]">{title}</p>
            {editingBrief && <p className="text-xs leading-[1.4] text-[#8f99a7]">Versi {editingBrief.version}, menyimpan membuat versi baru</p>}
          </div>
          <button
            type="button"
            onClick={close}
            disabled={save.isPending}
            aria-label={`Tutup ${title.toLowerCase()}`}
            className="flex size-5 shrink-0 items-center justify-center text-[#6a7789]"
          >
            <X size={20} strokeWidth={1} absoluteStrokeWidth />
          </button>
        </div>

        <div className="flex min-h-0 w-full flex-1 flex-col items-start gap-5 overflow-y-auto p-4 sm:p-6 [&>*]:shrink-0">
          {formError && (
            <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">{formError}</p>
          )}

          <Section title="Tentang Brand" description="Dibaca AI sebelum membuat gambar dan menulis caption.">
            {textField('brand_name', 'Nama Brand', 'Mis. ASMI Parfum', { required: true })}
            {textField('description', 'Deskripsi', 'Ceritakan brand, produk, dan keunggulannya. Mis. parfum lokal, tahan 12 jam', {
              multiline: true,
            })}
            {textField('target_audience', 'Target Pembeli', 'Mis. wanita 20-35 tahun, Jabodetabek, suka parfum manis', {
              hint: 'Opsional.',
            })}
          </Section>

          <Section title="Tampilan Brand" description="Warna dipakai AI untuk latar, tulisan, dan dekorasi gambar.">
            <Controller
              control={control}
              name="brand_colors"
              render={({ field }) => (
                <div className="flex w-full flex-col gap-2">
                  <FieldLabel hint="Wajib diisi sebelum membuat konten.">Warna Brand</FieldLabel>
                  <ColorList value={field.value} onChange={field.onChange} />
                </div>
              )}
            />
            {tagField('hashtags', 'Hashtag Wajib', 'Mis. asmiparfum, tekan Enter')}
          </Section>

          <Section
            title="Logo & Foto Produk"
            description="Dipakai AI apa adanya: botol, kemasan, label, dan logo tidak digambar ulang. Foto referensi gaya simpan di Pustaka Aset."
          >
            <BriefAssetsField branchId={branchId} value={assets} onChange={setAssets} />
          </Section>

          <Section title="Catatan untuk AI" description="Opsional. Gaya bahasa caption diatur lewat Kategori Konten saat membuat konten.">
            {textField('notes', 'Catatan', 'Mis. boleh sebut bersertifikat BPOM, jangan pakai kata "obat", selalu sebut tersedia di Shopee', {
              multiline: true,
            })}
          </Section>

          <div className="flex w-full items-start gap-3 rounded-xl border border-[#ebedf1] px-4 py-3">
            <div className="flex flex-1 flex-col gap-1">
              <p className="text-sm leading-[1.4] font-medium text-[#20242d]">Aktifkan Brief</p>
              <p className="text-xs leading-[1.4] text-[#8f99a7]">Brief nonaktif tetap tersimpan, tapi tidak dipakai AI.</p>
            </div>
            <Controller
              control={control}
              name="is_active"
              render={({ field }) => <Switch checked={field.value} onChange={(event) => field.onChange(event.target.checked)} />}
            />
          </div>
        </div>

        <div className="flex w-full shrink-0 items-center justify-end gap-3 border-t border-[#e7e9ed] px-4 sm:px-6 py-4 [&>*]:flex-1 sm:[&>*]:flex-none">
          <Button
            type="button"
            variant="outlined"
            onClick={close}
            disabled={save.isPending}
            sx={{
              height: '36px',
              px: '16px',
              textTransform: 'none',
              borderRadius: '8px',
              borderColor: '#4e5bd6',
              color: '#4e5bd6',
              bgcolor: '#fdfeff',
              fontWeight: 600,
              '&:hover': { borderColor: '#4e5bd6', backgroundColor: '#f7f8fc' },
            }}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={save.isPending}
            sx={{
              height: '36px',
              px: '16px',
              bgcolor: '#4e5bd6',
              color: '#fdfeff',
              textTransform: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              boxShadow: 'none',
              '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
            }}
          >
            {save.isPending ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </div>
      </form>
    </Drawer>
  )
}
