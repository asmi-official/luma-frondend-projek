import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { isAxiosError } from 'axios'
import { ArrowRight, ChevronDown, Info, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useCabangs } from '../../api/cabang'
import { useCreateInventory, useUpdateInventory, type Inventory, type StatusDocument } from '../../api/inventory'
import { useIngredients, type Ingredient } from '../../api/ingredient'
import { useProducts } from '../../api/product'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import {
  INVENTORY_SERVER_FIELD_MAP,
  STATUS_DOCUMENTS,
  STOCK_ADJUSTMENT_REASONS,
  STOCK_ADJUSTMENT_TYPES,
  isSubtraction,
  type InventoryItemKind,
  type StockAdjustmentFormValues,
  type StockAdjustmentType,
} from '../../pages/inventory/types'
import { formatQuantity, parseQuantity, toQuantityText } from '../../utils/quantity'
import SearchableSelect, { type SearchableSelectOption } from '../global/SearchableSelect'

const SEARCH_LIMIT = 20

const ADJUSTMENT_TYPE_OPTIONS = (Object.keys(STOCK_ADJUSTMENT_TYPES) as StockAdjustmentType[]).map((value) => ({
  value,
  label: STOCK_ADJUSTMENT_TYPES[value],
}))

const STATUS_DESCRIPTIONS: Record<StatusDocument, string> = {
  Draft: 'Masih bisa diubah',
  Selesai: 'Final, stok langsung berubah',
}

const ITEM_KIND_OPTIONS: { value: InventoryItemKind; label: string }[] = [
  { value: 'product', label: 'Produk' },
  { value: 'ingredient', label: 'Bahan Baku' },
]

/** The product or ingredient to pick, with its stock and unit for the preview */
type ItemOption = SearchableSelectOption & { stock: number; unit: string }

const toIngredientOption = (
  ingredient: Pick<Ingredient, 'id' | 'name' | 'stock'> & { unit: { value_param: string } | null },
): ItemOption => ({
  value: ingredient.id,
  label: ingredient.name,
  stock: ingredient.stock,
  unit: ingredient.unit?.value_param ?? '',
})

function toItemOption({ product, ingredient }: Pick<Inventory, 'product' | 'ingredient'>): ItemOption | null {
  if (ingredient) return toIngredientOption(ingredient)
  return product && { value: product.id, label: `${product.name} (${product.sku})`, stock: product.stock, unit: product.unit }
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
    '&.Mui-disabled': { backgroundColor: '#f6f7f8' },
    '&.Mui-disabled fieldset': { borderColor: '#e9e9ea' },
  },
  '& .MuiOutlinedInput-input': { padding: '12px', lineHeight: 1.4, height: 'auto' },
  '& .MuiOutlinedInput-input::placeholder': { color: '#a6a7ab', opacity: 1 },
  '& .MuiSelect-icon': { right: '12px', color: '#a6a7ab' },
  '& .MuiSelect-select.MuiOutlinedInput-input': { paddingRight: '38px' },
}

// Autocomplete adds its own root padding; the input itself keeps the 12px look of the other fields
const searchableSx = {
  ...inputSx,
  '& .MuiOutlinedInput-root': { ...inputSx['& .MuiOutlinedInput-root'], padding: '0 9px 0 0' },
  '& .MuiOutlinedInput-root .MuiAutocomplete-input': { padding: '12px' },
  '& .MuiAutocomplete-endAdornment .MuiSvgIcon-root': { color: '#a6a7ab' },
}

function SelectChevron({ className }: { className?: string }) {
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

function RadioDot({ checked }: { checked: boolean }) {
  return (
    <span
      className={`flex size-4 shrink-0 items-center justify-center rounded-full border bg-white ${
        checked ? 'border-[#4e5bd6]' : 'border-[#cbced2]'
      }`}
    >
      {checked && <span className="size-1.5 rounded-full bg-[#4a54c4]" />}
    </span>
  )
}

function PreviewBlock({ label, value, valueClassName }: { label: string; value: string; valueClassName: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col justify-end gap-1 leading-[1.4]">
      <p className="text-xs text-[#8f99a7]">{label}</p>
      <p className={`font-semibold whitespace-nowrap ${valueClassName}`}>{value}</p>
    </div>
  )
}

const emptyValues: StockAdjustmentFormValues = {
  companyId: '',
  itemKind: 'product',
  itemId: '',
  type: 'add',
  quantity: '',
  reason: '',
  note: '',
  status: 'Draft',
}

export type AdjustmentDrawerTarget =
  /** New document, optionally prefilled from an existing one, or for a given ingredient */
  | { mode: 'create'; prefill?: Inventory | null; ingredient?: Ingredient }
  /** Edit a Draft document */
  | { mode: 'edit'; inventory: Inventory }

type InventoryAdjustmentDrawerProps = {
  target: AdjustmentDrawerTarget | null
  onClose: () => void
  onSaved: (message: { title: string; description: string }) => void
}

export default function InventoryAdjustmentDrawer({ target, onClose, onSaved }: InventoryAdjustmentDrawerProps) {
  const open = target !== null
  const editing = target?.mode === 'edit' ? target.inventory : null
  const prefill = target?.mode === 'create' ? target.prefill ?? null : editing

  const { control, handleSubmit, reset, setError, setValue } = useForm<StockAdjustmentFormValues>({
    defaultValues: emptyValues,
  })
  const createMutation = useCreateInventory()
  const updateMutation = useUpdateInventory()
  const isSaving = createMutation.isPending || updateMutation.isPending
  const [formError, setFormError] = useState<string | null>(null)

  const [companySearch, setCompanySearch] = useState('')
  const [itemSearch, setItemSearch] = useState('')
  const debouncedCompanySearch = useDebouncedValue(companySearch.trim())
  const debouncedItemSearch = useDebouncedValue(itemSearch.trim())
  const [selectedItem, setSelectedItem] = useState<ItemOption | null>(null)

  const fallbackCompany: SearchableSelectOption | null = prefill?.company
    ? { value: prefill.company.id, label: prefill.company.company_name }
    : null
  const givenIngredient = target?.mode === 'create' ? target.ingredient : undefined
  const fallbackItem = givenIngredient ? toIngredientOption(givenIngredient) : prefill && toItemOption(prefill)

  // Start from a clean (or prefilled) form every time the drawer opens
  useEffect(() => {
    if (!target) return
    const source = target.mode === 'edit' ? target.inventory : target.prefill ?? null
    const ingredient = target.mode === 'create' ? target.ingredient : undefined
    // Opened from a detail (edit, or a new adjustment based on it): every field starts from that document.
    // A new document always starts as Draft
    reset(
      source
        ? {
            companyId: source.company_id,
            itemKind: source.ingredient_id ? 'ingredient' : 'product',
            itemId: source.ingredient_id ?? source.product_id ?? '',
            type: isSubtraction(source) ? 'subtract' : 'add',
            quantity: toQuantityText(source.stock),
            reason: source.reason,
            note: source.notes ?? '',
            status: target.mode === 'edit' ? source.status_document : 'Draft',
          }
        : ingredient
          ? { ...emptyValues, itemKind: 'ingredient', itemId: ingredient.id }
          : emptyValues,
    )
    setSelectedItem(ingredient ? toIngredientOption(ingredient) : source && toItemOption(source))
    setFormError(null)
    setCompanySearch('')
    setItemSearch('')
  }, [target, reset])

  const { data: cabangsData, isFetching: isCompanyLoading } = useCabangs({
    search: debouncedCompanySearch || undefined,
    sort: 'company_name',
    order: 'asc',
    limit: SEARCH_LIMIT,
  })
  const [itemKind, type, quantityText, status] = useWatch({ control, name: ['itemKind', 'type', 'quantity', 'status'] })
  const isIngredient = itemKind === 'ingredient'
  const { data: ingredientsData, isFetching: isIngredientLoading } = useIngredients(
    { search: debouncedItemSearch || undefined, sort: 'name', order: 'asc', limit: SEARCH_LIMIT },
    { enabled: open && isIngredient },
  )
  const { data: productsData, isFetching: isProductLoading } = useProducts({
    search: debouncedItemSearch || undefined,
    filter: [{ key: 'active', operator: 'equal', value: true }],
    sort: 'name',
    order: 'asc',
    limit: SEARCH_LIMIT,
  })

  const companyOptions: SearchableSelectOption[] = (cabangsData?.data ?? []).map((company) => ({
    value: company.id,
    label: company.company_cabang ? company.company_name : `${company.company_name} (Pusat)`,
  }))
  const itemOptions: ItemOption[] = isIngredient
    ? (ingredientsData?.data ?? []).map(toIngredientOption)
    : (productsData?.data ?? []).flatMap((product) => toItemOption({ product, ingredient: null }) ?? [])
  const reasonOptions = STOCK_ADJUSTMENT_REASONS.map((value) => ({ value, label: value }))

  const quantity = parseQuantity(quantityText) || 0
  const delta = type === 'add' ? quantity : -quantity
  const unit = selectedItem?.unit ?? ''
  const withUnit = (value: number) => `${formatQuantity(value)} ${unit}`.trim()
  const adjustmentLabel = selectedItem
    ? `${delta > 0 ? '+' : delta < 0 ? '-' : ''}${withUnit(Math.abs(delta))}`
    : '-'
  const adjustmentColor = delta > 0 ? 'text-[#149042]' : delta < 0 ? 'text-[#d1293d]' : 'text-[#20242d]'

  const handleError = (error: unknown) => {
    if (!isAxiosError(error)) {
      setFormError('Terjadi kesalahan. Silakan coba lagi.')
      return
    }
    const data = error.response?.data as { message?: string; errors?: { field: string; message: string }[] } | undefined
    let shownOnField = false
    data?.errors?.forEach(({ field, message }) => {
      const formField = INVENTORY_SERVER_FIELD_MAP[field]
      if (formField) {
        setError(formField, { type: 'server', message })
        shownOnField = true
      }
    })
    if (!shownOnField) setFormError(data?.errors?.[0]?.message ?? data?.message ?? 'Terjadi kesalahan. Silakan coba lagi.')
  }

  const submit = (values: StockAdjustmentFormValues) => {
    setFormError(null)
    const payload = {
      company_id: values.companyId,
      ...(isIngredient ? { ingredient_id: values.itemId } : { product_id: values.itemId }),
      type_of_adjustment: STOCK_ADJUSTMENT_TYPES[values.type],
      stock: parseQuantity(values.quantity),
      reason: values.reason,
      notes: values.note.trim() || null,
      status_document: values.status,
    }
    const itemName = selectedItem?.label ?? 'barang'
    const isFinished = values.status === 'Selesai'

    if (editing) {
      updateMutation.mutate(
        { id: editing.id, ...payload },
        {
          onSuccess: () =>
            onSaved({
              title: isFinished ? 'Penyesuaian stok diselesaikan' : 'Penyesuaian stok diperbarui',
              description: isFinished
                ? `Penyesuaian ${itemName} sudah final`
                : `Draft penyesuaian ${itemName} telah disimpan`,
            }),
          onError: handleError,
        },
      )
      return
    }

    createMutation.mutate(payload, {
      onSuccess: () =>
        onSaved({
          title: 'Penyesuaian stok disimpan',
          description: isFinished
            ? `Penyesuaian ${itemName} disimpan dengan status Selesai`
            : `Draft penyesuaian ${itemName} telah dibuat`,
        }),
      onError: handleError,
    })
  }

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.4)' } },
        paper: {
          sx: {
            width: '480px',
            maxWidth: '100vw',
            boxShadow: '-8px 0px 32px 0px rgba(16, 24, 40, 0.16)',
          },
        },
      }}
    >
      <form onSubmit={handleSubmit(submit)} className="flex h-full w-full flex-col items-start bg-white">
        <div className="flex w-full shrink-0 items-center justify-between border-b border-[#ebedf1] px-6 py-5">
          <p className="text-base leading-[1.4] font-semibold text-[#20242d]">
            {editing ? 'Ubah Penyesuaian Stok' : 'Penyesuaian Stok'}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup penyesuaian stok"
            className="flex size-6 items-center justify-center text-[#6a7789]"
          >
            <X size={24} strokeWidth={2} />
          </button>
        </div>

        <div className="flex min-h-0 w-full flex-1 flex-col items-start gap-5 overflow-y-auto p-6 [&>*]:shrink-0">
          <p className="w-full text-sm leading-[1.4] text-[#6a7789]">
            Sesuaikan jumlah stok berdasarkan kondisi aktual di cabang
          </p>

          {formError && (
            <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">
              {formError}
            </p>
          )}

          <Controller
            control={control}
            name="companyId"
            rules={{ required: 'Cabang wajib diisi' }}
            render={({ field, fieldState }) => (
              <div className="flex w-full flex-col gap-2">
                <FieldLabel required>Cabang</FieldLabel>
                <SearchableSelect
                  value={field.value}
                  onChange={(value) => field.onChange(value)}
                  onBlur={field.onBlur}
                  options={companyOptions}
                  fallbackOption={fallbackCompany}
                  placeholder="Cari atau pilih cabang"
                  onSearchChange={setCompanySearch}
                  loading={isCompanyLoading}
                  noOptionsText="Cabang tidak ditemukan"
                  error={fieldState.error?.message}
                  sx={searchableSx}
                />
              </div>
            )}
          />

          <Controller
            control={control}
            name="itemKind"
            render={({ field }) => (
              <div className="flex w-full flex-col gap-2">
                <FieldLabel required>Barang</FieldLabel>
                <div role="radiogroup" className="flex w-full items-start gap-3">
                  {ITEM_KIND_OPTIONS.map((option) => {
                    const checked = field.value === option.value
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => {
                          if (checked) return
                          field.onChange(option.value)
                          setValue('itemId', '')
                          setSelectedItem(null)
                          setItemSearch('')
                        }}
                        className={`flex min-w-0 flex-1 items-center gap-2 rounded-xl border px-4 py-3 text-left ${
                          checked ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#e9e9ea] bg-white hover:border-[#c7c9ce]'
                        }`}
                      >
                        <RadioDot checked={checked} />
                        <span className="text-sm leading-[1.4] font-medium whitespace-nowrap text-[#20242d]">
                          {option.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          />

          <Controller
            control={control}
            name="itemId"
            rules={{ validate: (value) => Boolean(value) || `${isIngredient ? 'Bahan' : 'Produk'} wajib diisi` }}
            render={({ field, fieldState }) => (
              <div className="flex w-full flex-col gap-2">
                <FieldLabel required>{isIngredient ? 'Bahan' : 'Produk'}</FieldLabel>
                <SearchableSelect
                  value={field.value}
                  onChange={(value, option) => {
                    field.onChange(value)
                    setSelectedItem(option)
                  }}
                  onBlur={field.onBlur}
                  options={itemOptions}
                  fallbackOption={fallbackItem}
                  placeholder={isIngredient ? 'Cari nama bahan' : 'Cari nama produk atau SKU'}
                  onSearchChange={setItemSearch}
                  loading={isIngredient ? isIngredientLoading : isProductLoading}
                  noOptionsText={isIngredient ? 'Bahan tidak ditemukan' : 'Produk tidak ditemukan'}
                  error={fieldState.error?.message}
                  sx={searchableSx}
                />
              </div>
            )}
          />

          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <div className="flex w-full flex-col gap-2">
                <FieldLabel required>Jenis Penyesuaian</FieldLabel>
                <div role="radiogroup" className="flex w-full items-start gap-3">
                  {ADJUSTMENT_TYPE_OPTIONS.map((option) => {
                    const checked = field.value === option.value
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => field.onChange(option.value)}
                        className={`flex min-w-0 flex-1 items-center gap-2 rounded-xl border px-4 py-3 text-left ${
                          checked ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#e9e9ea] bg-white hover:border-[#c7c9ce]'
                        }`}
                      >
                        <RadioDot checked={checked} />
                        <span className="text-sm leading-[1.4] font-medium whitespace-nowrap text-[#20242d]">
                          {option.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          />

          <Controller
            control={control}
            name="quantity"
            rules={{
              required: 'Jumlah wajib diisi',
              validate: (value) => {
                const amount = parseQuantity(value)
                if (!(amount > 0)) return 'Jumlah harus lebih dari 0'
                if (!isIngredient && !Number.isInteger(amount)) return 'Jumlah produk harus angka bulat'
                if (type === 'subtract' && selectedItem && amount > selectedItem.stock) {
                  return `Jumlah tidak boleh melebihi stok saat ini (${withUnit(selectedItem.stock)})`
                }
                return true
              },
            }}
            render={({ field, fieldState }) => (
              <div className="flex w-full flex-col gap-2">
                <FieldLabel required>Jumlah</FieldLabel>
                <TextField
                  {...field}
                  onChange={(e) => field.onChange(e.target.value.replace(isIngredient ? /[^\d.,]/g : /\D/g, ''))}
                  fullWidth
                  placeholder="0"
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  sx={inputSx}
                  slotProps={{ htmlInput: { inputMode: isIngredient ? 'decimal' : 'numeric' } }}
                />
              </div>
            )}
          />

          <div className="flex w-full flex-col items-start gap-3 rounded-xl border border-[#dcdef7] bg-[#f6f7fe] p-4">
            <div className="flex w-full items-stretch gap-3">
              <PreviewBlock
                label="Stok Saat Ini"
                value={selectedItem ? withUnit(selectedItem.stock) : '-'}
                valueClassName="text-base text-[#20242d]"
              />
              <ArrowRight size={18} strokeWidth={1} absoluteStrokeWidth className="mb-1.5 shrink-0 self-end text-[#a6a7ab]" />
              <PreviewBlock label="Penyesuaian" value={adjustmentLabel} valueClassName={`text-base ${adjustmentColor}`} />
              <ArrowRight size={18} strokeWidth={1} absoluteStrokeWidth className="mb-1.5 shrink-0 self-end text-[#a6a7ab]" />
              <PreviewBlock
                label="Stok Setelah Penyesuaian"
                value={selectedItem ? withUnit(Math.max(0, selectedItem.stock + delta)) : '-'}
                valueClassName="text-xl text-[#3e49ab]"
              />
            </div>
            <div className="flex w-full items-center gap-1.5">
              <Info size={16} strokeWidth={1} absoluteStrokeWidth className="shrink-0 text-[#a6a7ab]" />
              <p className="min-w-0 flex-1 text-xs leading-[1.4] text-[#6a7789]">
                {status === 'Selesai'
                  ? 'Stok langsung berubah dan dokumennya tidak dapat diubah lagi.'
                  : 'Disimpan sebagai Draft. Stok baru berubah setelah diselesaikan.'}
              </p>
            </div>
          </div>

          <Controller
            control={control}
            name="reason"
            rules={{ required: 'Alasan wajib diisi' }}
            render={({ field, fieldState }) => (
              <div className="flex w-full flex-col gap-2">
                <FieldLabel required>Alasan</FieldLabel>
                <TextField
                  select
                  fullWidth
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                  onBlur={field.onBlur}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  sx={inputSx}
                  slotProps={{
                    select: {
                      displayEmpty: true,
                      IconComponent: SelectChevron,
                      renderValue: (selected: unknown) =>
                        selected ? String(selected) : <span className="text-[#a6a7ab]">Pilih alasan penyesuaian</span>,
                    },
                  }}
                >
                  {/* A reason saved earlier that is no longer in the list stays selectable */}
                  {field.value && !reasonOptions.some((option) => option.value === field.value) && (
                    <MenuItem value={field.value} sx={{ fontSize: '14px' }}>
                      {field.value}
                    </MenuItem>
                  )}
                  {reasonOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value} sx={{ fontSize: '14px' }}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </div>
            )}
          />

          <Controller
            control={control}
            name="note"
            render={({ field, fieldState }) => (
              <div className="flex w-full flex-col gap-2">
                <FieldLabel>Catatan</FieldLabel>
                <TextField
                  {...field}
                  fullWidth
                  multiline
                  placeholder="Tambahkan catatan (opsional)"
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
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

          <Controller
            control={control}
            name="status"
            render={({ field, fieldState }) => (
              <div className="flex w-full flex-col gap-2">
                <FieldLabel required>Status Dokumen</FieldLabel>
                <div role="radiogroup" className="flex w-full items-start gap-3">
                  {STATUS_DOCUMENTS.map((option) => {
                    const checked = field.value === option
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => field.onChange(option)}
                        className={`flex min-w-0 flex-1 items-start gap-2 rounded-xl border px-4 py-3 text-left ${
                          checked ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#e9e9ea] bg-white hover:border-[#c7c9ce]'
                        }`}
                      >
                        <span className="mt-0.5">
                          <RadioDot checked={checked} />
                        </span>
                        <span className="flex min-w-0 flex-col leading-[1.4]">
                          <span className="text-sm font-medium text-[#20242d]">{option}</span>
                          <span className="text-xs text-[#8f99a7]">{STATUS_DESCRIPTIONS[option]}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
                {fieldState.error && <p className="text-xs text-[#d32f2f]">{fieldState.error.message}</p>}
              </div>
            )}
          />
        </div>

        <div className="flex w-full shrink-0 items-center justify-end gap-3 border-t border-[#ebedf1] px-6 py-4">
          <Button
            type="button"
            variant="outlined"
            onClick={onClose}
            disabled={isSaving}
            sx={{
              height: '40px',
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
              height: '40px',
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
    </Drawer>
  )
}
