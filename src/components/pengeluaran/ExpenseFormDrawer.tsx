import Autocomplete from '@mui/material/Autocomplete'
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { ChevronDown, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { isAxiosError } from 'axios'
import { Controller, useFieldArray, useForm, useWatch, type Path } from 'react-hook-form'
import { useCabangs } from '../../api/cabang'
import { useCreatePurchase, useUpdatePurchase, type Purchase, type PurchaseStatus } from '../../api/purchase'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { branchLabel, useActiveBranch } from '../../hooks/useActiveBranch'
import { attachmentFromUrl, EXPENSE_STATUSES, type ExpenseAttachment } from '../../pages/pengeluaran/types'
import { formatRupiah, parseRupiah } from '../../utils/currency'
import DateTimeInput from '../global/DateTimeInput'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import SearchableSelect, { type SearchableSelectOption } from '../global/SearchableSelect'
import AttachmentUpload from '../global/AttachmentUpload'

const UNIT_OPTIONS = ['pcs', 'pak', 'kg', 'gram', 'liter', 'ml', 'botol', 'karung', 'galon', 'sachet', 'roll', 'set', 'unit', 'kali', 'bulan']

type ItemValues = {
  name: string
  /** Kept as text so the field can be empty while typing */
  quantity: string
  unit: string
  price: number
}

type ExpenseFormValues = {
  date: string
  branch: string
  supplier: string
  notes: string
  items: ItemValues[]
  invoice: ExpenseAttachment | null
  status: PurchaseStatus
}

const emptyItem: ItemValues = { name: '', quantity: '', unit: 'pcs', price: 0 }

const STATUS_DESCRIPTIONS: Record<PurchaseStatus, string> = {
  Draft: 'Masih bisa diubah',
  Selesai: 'Final, masuk total belanja',
  Void: 'Dibatalkan, terkunci',
}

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
  '& .MuiOutlinedInput-input::placeholder': { color: '#8f99a7', opacity: 1 },
  // A filled-in branch that cannot be changed must not look like a placeholder
  '& .MuiInputBase-input.Mui-disabled': { WebkitTextFillColor: '#6a7789' },
  '& .MuiOutlinedInput-root.Mui-disabled': { backgroundColor: '#f6f7f8', '& fieldset': { borderColor: '#e9e9ea' } },
  '& .MuiFormHelperText-root': { mx: 0 },
}

// The item table uses 44px-high fields
const cellSx = {
  ...inputSx,
  '& .MuiOutlinedInput-input': { padding: '0 12px', height: '42px', lineHeight: 1.4 },
  // Same selector strength as MUI's own select rule (which sets height: auto), so the select stays 44px high
  '& .MuiSelect-select.MuiInputBase-input.MuiOutlinedInput-input': {
    display: 'flex',
    alignItems: 'center',
    height: '42px',
    minHeight: 0,
    padding: '0 32px 0 12px',
    boxSizing: 'border-box',
  },
  '& .MuiSelect-icon': { right: '8px', color: '#8f99a7' },
  '& .MuiInputAdornment-root': { mr: '4px', '& p': { fontSize: '14px', color: '#20242d' } },
  '& .MuiOutlinedInput-root.MuiInputBase-adornedStart': { paddingLeft: '12px' },
  '& .MuiOutlinedInput-root.MuiInputBase-adornedStart .MuiOutlinedInput-input': { paddingLeft: 0 },
}

const searchableSx = {
  ...inputSx,
  '& .MuiOutlinedInput-root': { ...inputSx['& .MuiOutlinedInput-root'], padding: '0 9px 0 0' },
  '& .MuiOutlinedInput-root .MuiAutocomplete-input': { padding: '12px' },
  '& .MuiAutocomplete-endAdornment .MuiSvgIcon-root': { color: '#8f99a7' },
}

function UnitChevron({ className }: { className?: string }) {
  return <ChevronDown size={18} strokeWidth={1} absoluteStrokeWidth className={className} />
}

function FieldLabel({ children, required = false }: { children: ReactNode; required?: boolean }) {
  return (
    <label className="flex items-center gap-1 text-sm leading-[1.4] font-medium whitespace-nowrap text-[#20242d]">
      {children}
      {required && <span className="text-xs text-[#a72131]">*</span>}
    </label>
  )
}

function formatLongDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

const formatTotal = (amount: number) => `Rp ${amount.toLocaleString('id-ID')}`

export type ExpenseFormTarget =
  | { mode: 'create' }
  /** Only a Draft can be edited */
  | { mode: 'edit'; purchase: Purchase }

const COPY = {
  create: {
    title: 'Catat Pengeluaran',
    description: 'Catat belanja barang dan biaya operasional agar pengeluaran cabang tetap terpantau.',
    saved: 'Pengeluaran berhasil dicatat',
  },
  edit: {
    title: 'Edit Pengeluaran',
    description: 'Ubah detail pengeluaran yang masih berstatus Draft.',
    saved: 'Pengeluaran berhasil diubah',
  },
}

const ITEM_FIELD_BY_API_FIELD: Record<string, string> = {
  item_name: 'name',
  quantity: 'quantity',
  unit: 'unit',
  unit_price: 'price',
}

/** Backend validation field -> form field, e.g. items[0].unit_price -> items.0.price */
function toFormField(field: string): Path<ExpenseFormValues> | null {
  const direct: Record<string, Path<ExpenseFormValues>> = {
    purchase_date: 'date',
    company_id: 'branch',
    supplier_name: 'supplier',
    note: 'notes',
  }
  if (direct[field]) return direct[field]
  const match = field.match(/^items\[(\d+)\]\.(item_name|quantity|unit|unit_price)$/)
  if (!match) return null
  return `items.${Number(match[1])}.${ITEM_FIELD_BY_API_FIELD[match[2]]}` as Path<ExpenseFormValues>
}

type ExpenseFormDrawerProps = {
  target: ExpenseFormTarget | null
  onClose: () => void
  onSaved: (purchase: Purchase, message: { title: string; description: string }) => void
}

/** Create and edit form for an expense (same layout, only the copy and starting values differ) */
export default function ExpenseFormDrawer({ target, onClose, onSaved }: ExpenseFormDrawerProps) {
  const editingPurchase = target?.mode === 'edit' ? target.purchase : null
  const copy = COPY[target?.mode ?? 'create']
  const { control, handleSubmit, reset, setError, setValue, getValues } = useForm<ExpenseFormValues>({
    defaultValues: { date: '', branch: '', supplier: '', notes: '', items: [emptyItem], invoice: null, status: 'Draft' },
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const watchedItems = useWatch({ control, name: 'items' }) ?? []
  const createMutation = useCreatePurchase()
  const updateMutation = useUpdatePurchase()
  const isSaving = createMutation.isPending || updateMutation.isPending
  const [formError, setFormError] = useState<string | null>(null)

  const [previewAttachment, setPreviewAttachment] = useState<ExpenseAttachment | null>(null)
  const [branchSearch, setBranchSearch] = useState('')
  const debouncedBranchSearch = useDebouncedValue(branchSearch.trim())
  const { data: cabangsData, isFetching: isBranchLoading } = useCabangs({
    search: debouncedBranchSearch || undefined,
    sort: 'company_name',
    order: 'asc',
    limit: 20,
  })
  const branchOptions: SearchableSelectOption[] = (cabangsData?.data ?? []).map((company) => ({
    value: company.id,
    label: company.company_cabang ? company.company_name : `${company.company_name} (Pusat)`,
  }))
  const { branches, activeBranch } = useActiveBranch()
  // The filled-in branch may be outside the 20 loaded options
  const fallbackBranch: SearchableSelectOption | null = editingPurchase?.company
    ? { value: editingPurchase.company.id, label: editingPurchase.company.company_name }
    : activeBranch && { value: activeBranch.id, label: branchLabel(activeBranch) }

  // Every time the drawer opens: an edit starts from the saved values, a new expense from today with one empty item
  useEffect(() => {
    if (!target) return
    reset(
      target.mode === 'edit'
        ? {
            date: target.purchase.purchase_date,
            branch: target.purchase.company_id,
            supplier: target.purchase.supplier_name ?? '',
            notes: target.purchase.note ?? '',
            items: (target.purchase.items ?? []).map((item) => ({
              name: item.item_name,
              quantity: String(Number(item.quantity)),
              unit: item.unit,
              price: Number(item.unit_price),
            })),
            invoice: attachmentFromUrl(target.purchase.attachment_url),
            status: target.purchase.status,
          }
        : {
            date: new Date().toLocaleDateString('en-CA'),
            branch: '',
            supplier: '',
            notes: '',
            items: [{ ...emptyItem }],
            invoice: null,
            status: 'Draft',
          },
    )
    setBranchSearch('')
    setFormError(null)
  }, [target, reset])

  // Starts at the branch picked in the sidebar, or the only one there is; declared after the reset above, so it is not cleared by it
  useEffect(() => {
    if (target?.mode === 'create' && activeBranch && !getValues('branch')) setValue('branch', activeBranch.id)
  }, [target, activeBranch, getValues, setValue])

  const subtotals = watchedItems.map((item) => (Number(item?.quantity) || 0) * (item?.price || 0))
  const total = subtotals.reduce((sum, value) => sum + value, 0)
  const today = new Date().toLocaleDateString('en-CA')

  const handleError = (error: unknown) => {
    if (!isAxiosError(error)) {
      setFormError('Terjadi kesalahan. Silakan coba lagi.')
      return
    }
    const data = error.response?.data as { message?: string; errors?: { field: string; message: string }[] } | undefined
    let shownOnField = false
    data?.errors?.forEach(({ field, message }) => {
      const formField = toFormField(field)
      if (formField) {
        setError(formField, { type: 'server', message })
        shownOnField = true
      }
    })
    if (!shownOnField) setFormError(data?.errors?.[0]?.message ?? data?.message ?? 'Terjadi kesalahan. Silakan coba lagi.')
  }

  const submit = (values: ExpenseFormValues) => {
    setFormError(null)
    const payload = {
      purchase_date: values.date,
      company_id: values.branch,
      supplier_name: values.supplier.trim() || null,
      note: values.notes.trim() || null,
      items: values.items.map((item) => ({
        item_name: item.name.trim(),
        quantity: Number(item.quantity),
        unit: item.unit,
        unit_price: item.price,
      })),
      // Only a newly picked file is uploaded; a stored invoice stays as it is
      attachment: values.invoice?.file ?? null,
      status: values.status,
    }

    const handleSaved = (response: { data: Purchase }) =>
      onSaved(response.data, {
        title: copy.saved,
        description: editingPurchase
          ? `Perubahan ${response.data.purchase_number} telah disimpan`
          : `${response.data.purchase_number} disimpan dengan status ${response.data.status}`,
      })

    if (editingPurchase) {
      updateMutation.mutate({ id: editingPurchase.id, ...payload }, { onSuccess: handleSaved, onError: handleError })
    } else {
      createMutation.mutate(payload, { onSuccess: handleSaved, onError: handleError })
    }
  }

  return (
    <Drawer
      anchor="right"
      open={target !== null}
      onClose={onClose}
      slotProps={{
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.4)' } },
        paper: { sx: { width: '720px', maxWidth: '100vw', boxShadow: '-8px 0px 32px 0px rgba(16, 24, 40, 0.16)' } },
      }}
    >
      <form onSubmit={handleSubmit(submit)} className="flex h-full w-full flex-col items-start bg-white">
        <div className="flex w-full shrink-0 items-center border-b border-[#e7e9ed] px-4 sm:px-6 py-[18px]">
          <p className="min-w-0 flex-1 text-base leading-[1.4] font-semibold text-[#20242d]">{copy.title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Tutup ${copy.title.toLowerCase()}`}
            className="flex size-5 shrink-0 items-center justify-center text-[#6a7789]"
          >
            <X size={20} strokeWidth={1} absoluteStrokeWidth />
          </button>
        </div>

        <div className="flex min-h-0 w-full flex-1 flex-col items-start gap-5 overflow-y-auto p-4 sm:p-6 [&>*]:shrink-0">
          <p className="w-full text-sm leading-[1.4] text-[#6a7789]">{copy.description}</p>

          {formError && (
            <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">
              {formError}
            </p>
          )}

          <p className="w-full text-sm leading-[1.4] font-semibold text-[#20242d]">Informasi Pengeluaran</p>

          <div className="flex w-full flex-col items-start gap-5 sm:flex-row sm:gap-4">
            <Controller
              control={control}
              name="date"
              rules={{ required: 'Tanggal belanja wajib diisi' }}
              render={({ field, fieldState }) => (
                <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-1">
                  <FieldLabel required>Tanggal Belanja</FieldLabel>
                  <DateTimeInput
                    type="date"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    max={today}
                    placeholder="Pilih tanggal belanja"
                    formatValue={formatLongDate}
                    hasError={!!fieldState.error}
                  />
                  {fieldState.error && <p className="text-xs text-[#d32f2f]">{fieldState.error.message}</p>}
                </div>
              )}
            />

            <Controller
              control={control}
              name="branch"
              rules={{ required: 'Cabang wajib diisi' }}
              render={({ field, fieldState }) => (
                <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-1">
                  <FieldLabel required>Cabang</FieldLabel>
                  <SearchableSelect
                    value={field.value}
                    onChange={(value) => field.onChange(value)}
                    onBlur={field.onBlur}
                    options={branchOptions}
                    fallbackOption={fallbackBranch}
                    placeholder="Cari atau pilih cabang"
                    onSearchChange={setBranchSearch}
                    loading={isBranchLoading}
                    disabled={branches.length === 1 && !!field.value}
                    noOptionsText="Cabang tidak ditemukan"
                    error={fieldState.error?.message}
                    sx={searchableSx}
                  />
                </div>
              )}
            />
          </div>

          <Controller
            control={control}
            name="supplier"
            render={({ field }) => (
              <div className="flex w-full flex-col gap-2">
                <FieldLabel>Supplier (Opsional)</FieldLabel>
                <TextField {...field} fullWidth placeholder="Contoh: Toko Plastik Jaya" sx={inputSx} />
              </div>
            )}
          />

          <Controller
            control={control}
            name="notes"
            render={({ field }) => (
              <div className="flex w-full flex-col gap-2">
                <FieldLabel>Catatan (Opsional)</FieldLabel>
                <TextField
                  {...field}
                  fullWidth
                  multiline
                  placeholder="Tambahkan catatan pengeluaran"
                  sx={{
                    ...inputSx,
                    '& .MuiOutlinedInput-root': {
                      ...inputSx['& .MuiOutlinedInput-root'],
                      padding: '12px',
                      minHeight: '96px',
                      alignItems: 'flex-start',
                    },
                    '& .MuiOutlinedInput-input': { padding: 0, lineHeight: 1.4 },
                  }}
                />
              </div>
            )}
          />

          <p className="w-full text-sm leading-[1.4] font-semibold text-[#20242d]">Barang yang Dibeli</p>

          <div className="flex w-full flex-col items-start overflow-hidden rounded-xl border border-[#ebedf1] bg-white">
            <div className="hidden sm:flex w-full items-start gap-2 bg-[#fafafb] px-3 py-2.5 text-xs leading-[1.4] font-medium text-[#797c81]">
              <p className="min-w-0 flex-1">Produk / Barang</p>
              <p className="w-[72px] shrink-0">Jumlah</p>
              <p className="w-[88px] shrink-0">Satuan</p>
              <p className="w-[120px] shrink-0">Harga Satuan</p>
              <p className="w-[104px] shrink-0 text-right">Subtotal</p>
              <p className="w-8 shrink-0" />
            </div>

            {fields.map((itemField, index) => (
              <div
                key={itemField.id}
                className="flex w-full flex-wrap items-start gap-2 border-b border-[#ebedf1] p-3 last:border-b-0 sm:flex-nowrap"
              >
                <Controller
                  control={control}
                  name={`items.${index}.name`}
                  rules={{ validate: (value) => value.trim() !== '' || 'Nama barang wajib diisi' }}
                  render={({ field: { ref, ...field }, fieldState }) => (
                    <TextField
                      {...field}
                      // The ref must reach the <input>, so "Tambah Barang" can focus (and scroll to) the new row
                      inputRef={ref}
                      placeholder="Nama barang"
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      // On phones the name shares its line with the delete button only
                      sx={{ ...cellSx, flex: { xs: '1 1 calc(100% - 40px)', sm: 1 }, minWidth: 0 }}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name={`items.${index}.quantity`}
                  rules={{
                    validate: (value) => {
                      const amount = Number(value)
                      return (Number.isInteger(amount) && amount > 0) || 'Min. 1'
                    },
                  }}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      onChange={(e) => field.onChange(e.target.value.replace(/\D/g, ''))}
                      placeholder="0"
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      slotProps={{ htmlInput: { inputMode: 'numeric', 'aria-label': 'Jumlah' } }}
                      sx={{ ...cellSx, width: '72px', flexShrink: 0, order: { xs: 1, sm: 0 } }}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name={`items.${index}.unit`}
                  rules={{ required: 'Wajib' }}
                  render={({ field, fieldState }) => (
                    <Autocomplete
                      // A unit saved earlier that is not in the list stays selectable
                      options={field.value && !UNIT_OPTIONS.includes(field.value) ? [field.value, ...UNIT_OPTIONS] : UNIT_OPTIONS}
                      value={field.value || null}
                      onChange={(_, unit) => field.onChange(unit ?? '')}
                      onBlur={field.onBlur}
                      disableClearable={Boolean(field.value)}
                      autoHighlight
                      openOnFocus
                      noOptionsText="Tidak ada"
                      popupIcon={<UnitChevron />}
                      sx={{ width: '88px', flexShrink: 0, order: { xs: 1, sm: 0 } }}
                      slotProps={{
                        // The field is narrow, so the list opens wider than it
                        popper: { style: { minWidth: 140 }, placement: 'bottom-start' },
                        listbox: { sx: { fontSize: '14px' } },
                        paper: { sx: { borderRadius: '12px', mt: '4px', boxShadow: '0 10px 25px rgba(0,0,0,0.08)' } },
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="Cari"
                          error={!!fieldState.error}
                          helperText={fieldState.error?.message}
                          sx={{
                            ...cellSx,
                            '& .MuiOutlinedInput-root': {
                              ...cellSx['& .MuiOutlinedInput-root'],
                              height: '44px',
                              padding: '0 28px 0 12px !important',
                            },
                            '& .MuiOutlinedInput-root .MuiAutocomplete-input': { padding: 0, height: '42px', minWidth: 0 },
                            '& .MuiAutocomplete-endAdornment': { right: '6px' },
                            '& .MuiAutocomplete-popupIndicator': { color: '#8f99a7', p: '2px' },
                          }}
                        />
                      )}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name={`items.${index}.price`}
                  rules={{ validate: (value) => value > 0 || 'Wajib diisi' }}
                  render={({ field, fieldState }) => (
                    <TextField
                      value={formatRupiah(field.value)}
                      onChange={(e) => field.onChange(parseRupiah(e.target.value))}
                      onBlur={field.onBlur}
                      placeholder="0"
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      slotProps={{
                        input: { startAdornment: <InputAdornment position="start">Rp</InputAdornment> },
                        htmlInput: { inputMode: 'numeric', 'aria-label': 'Harga satuan' },
                      }}
                      sx={{ ...cellSx, flex: { xs: '1 1 0', sm: '0 0 120px' }, minWidth: 0, order: { xs: 1, sm: 0 } }}
                    />
                  )}
                />

                <p className="order-1 flex w-full items-center justify-between text-sm leading-[1.4] font-semibold whitespace-nowrap text-[#20242d] sm:order-none sm:h-11 sm:w-[104px] sm:shrink-0 sm:justify-end">
                  <span className="text-xs font-medium text-[#797c81] sm:hidden">Subtotal</span>
                  {formatTotal(subtotals[index] ?? 0)}
                </p>

                <button
                  type="button"
                  onClick={() => remove(index)}
                  disabled={fields.length === 1}
                  aria-label={`Hapus barang ${index + 1}`}
                  title={fields.length === 1 ? 'Minimal 1 barang' : 'Hapus barang'}
                  className="flex h-11 w-8 shrink-0 items-center justify-center rounded-md text-[#d1293d] hover:bg-[#fdedef] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                >
                  <Trash2 size={18} strokeWidth={1} absoluteStrokeWidth />
                </button>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outlined"
            onClick={() => append({ ...emptyItem })}
            startIcon={<Plus size={18} strokeWidth={1} absoluteStrokeWidth />}
            sx={{
              height: '32px',
              px: '16px',
              textTransform: 'none',
              borderRadius: '8px',
              borderColor: '#4e5bd6',
              color: '#4e5bd6',
              bgcolor: '#fdfeff',
              fontWeight: 600,
              '& .MuiButton-startIcon': { mr: '4px', ml: 0 },
              '&:hover': { borderColor: '#4e5bd6', backgroundColor: '#f7f8fc' },
            }}
          >
            Tambah Barang
          </Button>

          <div className="flex w-full items-center gap-4 rounded-2xl border border-[#dcdef7] bg-[#edeffb] px-5 py-4 leading-[1.4] whitespace-nowrap">
            <div className="flex min-w-0 flex-1 flex-col items-start gap-1 font-medium">
              <p className="text-xs text-[#6a7789]">Ringkasan Pengeluaran</p>
              <p className="text-sm text-[#20242d]">{fields.length} barang</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <p className="text-xs font-medium text-[#6a7789]">Total Pengeluaran</p>
              <p className="text-lg font-semibold text-[#4e5bd6]">{formatTotal(total)}</p>
            </div>
          </div>

          <Controller
            control={control}
            name="invoice"
            render={({ field }) => (
              <div className="flex w-full flex-col gap-2">
                <FieldLabel>Foto / File Invoice (Opsional)</FieldLabel>
                <AttachmentUpload
                  value={field.value}
                  onChange={field.onChange}
                  onPreview={setPreviewAttachment}
                  // The API can replace a stored invoice but not remove it
                  canRemove={!field.value || Boolean(field.value.file)}
                />

          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <div className="flex w-full flex-col gap-2">
                <FieldLabel required>Status</FieldLabel>
                <div role="radiogroup" className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:gap-3">
                  {EXPENSE_STATUSES.map((option) => {
                    const checked = field.value === option
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => field.onChange(option)}
                        className={`flex min-w-0 items-start gap-2 rounded-xl border px-4 py-3 text-left sm:flex-1 ${
                          checked ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#e9e9ea] bg-white hover:border-[#c7c9ce]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border bg-white ${
                            checked ? 'border-[#4e5bd6]' : 'border-[#cbced2]'
                          }`}
                        >
                          {checked && <span className="size-1.5 rounded-full bg-[#4a54c4]" />}
                        </span>
                        <span className="flex min-w-0 flex-col leading-[1.4]">
                          <span className="text-sm font-medium text-[#20242d]">{option}</span>
                          <span className="text-xs text-[#8f99a7]">{STATUS_DESCRIPTIONS[option]}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
                {field.value !== 'Draft' && (
                  <p className="text-xs leading-[1.4] text-[#a65e00]">
                    {field.value === 'Void'
                      ? 'Pengeluaran Void tidak bisa diubah lagi setelah disimpan.'
                      : 'Pengeluaran Selesai langsung dihitung dalam total belanja dan tidak bisa diedit dari halaman ini.'}
                  </p>
                )}
              </div>
            )}
          />
              </div>
            )}
          />
        </div>

        <div className="flex w-full shrink-0 items-center justify-end gap-3 border-t border-[#e7e9ed] px-4 sm:px-6 py-4 [&>*]:flex-1 sm:[&>*]:flex-none">
          <Button
            type="button"
            variant="outlined"
            onClick={onClose}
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
            disabled={isSaving}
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
            {isSaving ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </div>
      </form>

      <AttachmentPreviewModal
        attachment={previewAttachment}
        title="Invoice"
        onClose={() => setPreviewAttachment(null)}
      />
    </Drawer>
  )
}
