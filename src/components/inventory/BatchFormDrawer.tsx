import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { isAxiosError } from 'axios'
import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Controller, useFieldArray, useForm, useWatch, type Path } from 'react-hook-form'
import { useCreateInventoryBatch, useUpdateInventoryBatch, type InventoryBatch } from '../../api/inventoryBatch'
import { useProducts } from '../../api/product'
import { useUnits } from '../../api/unit'
import { branchLabel, useActiveBranch } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatQuantity, parseQuantity, toQuantityText } from '../../utils/quantity'
import { convertQuantity, isSameUnitKind } from '../../utils/unit'
import DrawerPanel from '../global/DrawerPanel'
import { FormField } from '../global/FormSection'
import { textFieldSx } from '../global/inputStyles'
import SearchableSelect, { type SearchableSelectOption } from '../global/SearchableSelect'

const PRODUCT_SEARCH_LIMIT = 20

const fieldSx = {
  ...textFieldSx,
  // A filled-in branch that cannot be changed must not look like a placeholder
  '& .MuiInputBase-input.Mui-disabled': { WebkitTextFillColor: '#6a7789' },
  '& .MuiOutlinedInput-root.Mui-disabled': { backgroundColor: '#f6f7f8' },
  '& .MuiOutlinedInput-input': { padding: '12px', lineHeight: 1.4, height: 'auto' },
  '& .MuiFormHelperText-root': { mx: 0 },
}

// Autocomplete adds its own root padding; the input itself keeps the look of the other fields
const searchableSx = {
  ...fieldSx,
  '& .MuiOutlinedInput-root': { ...textFieldSx['& .MuiOutlinedInput-root'], padding: '0 9px 0 0' },
  '& .MuiOutlinedInput-root .MuiAutocomplete-input': { padding: '12px' },
}

type ProductLine = {
  productId: string
  /** Kept as text so the field can be empty while typing */
  quantity: string
  unitId: string
}

type BatchFormValues = {
  companyId: string
  name: string
  unitId: string
  stock: string
  products: ProductLine[]
}

/** Backend validation field -> form field, e.g. items[0].unit_id -> products.0.unitId */
function toFormField(field: string): Path<BatchFormValues> | null {
  if (field === 'name' || field === 'stock') return field
  if (field === 'unit_id') return 'unitId'
  if (field === 'company_id') return 'companyId'
  const match = field.match(/^items\[(\d+)\]\.(product_id|quantity|unit_id)$/)
  if (!match) return null
  const key = { product_id: 'productId', quantity: 'quantity', unit_id: 'unitId' }[match[2]] as keyof ProductLine
  return `products.${Number(match[1])}.${key}`
}

const validateQuantity = (text: string) => (parseQuantity(text) > 0 ? true : 'Isi angka lebih dari 0')

/** Picks a product that uses the item */
function ProductSelect({
  branchId,
  value,
  onChange,
  onBlur,
  error,
  initialOption,
  excludedIds,
}: {
  /** Only products of the branch the item is bought for */
  branchId: string
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  error?: string
  initialOption: SearchableSelectOption | null
  /** Products picked on the other lines: each product can use the item only once */
  excludedIds: string[]
}) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search.trim())
  const { data, isFetching } = useProducts({
    search: debouncedSearch || undefined,
    filter: branchId ? [{ key: 'company_id', operator: 'equal', value: branchId }] : [],
    sort: 'name',
    order: 'asc',
    limit: PRODUCT_SEARCH_LIMIT,
  })

  return (
    <SearchableSelect
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      options={(data?.data ?? [])
        .filter((product) => !excludedIds.includes(product.id))
        .map((product) => ({ value: product.id, label: product.name }))}
      fallbackOption={initialOption}
      placeholder="Cari produk"
      onSearchChange={setSearch}
      loading={isFetching}
      noOptionsText="Produk tidak ditemukan"
      error={error}
      sx={searchableSx}
    />
  )
}

/** A new purchase (optionally of an item bought before), or an existing one to correct */
export type BatchFormTarget = { mode: 'create'; previous?: InventoryBatch } | { mode: 'edit'; batch: InventoryBatch }

type BatchFormDrawerProps = {
  target: BatchFormTarget
  onClose: () => void
  onSaved: (message: { title: string; description: string }) => void
}

/** Incoming stock: what was bought, how much, and the products that use it. Mount it only while it is open. */
export default function BatchFormDrawer({ target, onClose, onSaved }: BatchFormDrawerProps) {
  const batch = target.mode === 'edit' ? target.batch : null
  /** Where the item and its portions come from: the batch itself, or the previous purchase */
  const source = target.mode === 'edit' ? target.batch : target.previous
  const { units, isError: isUnitsError } = useUnits()
  const { branches: companies, activeBranch } = useActiveBranch()
  // The branch picked in the sidebar or the only one there is, else the head office
  const defaultCompanyId =
    (activeBranch ?? companies.find((company) => !company.company_cabang))?.id ?? ''
  const createMutation = useCreateInventoryBatch()
  const updateMutation = useUpdateInventoryBatch()
  const isSaving = createMutation.isPending || updateMutation.isPending
  const [formError, setFormError] = useState<string | null>(null)

  const { control, handleSubmit, setError, setValue, getValues } = useForm<BatchFormValues>({
    defaultValues: {
      companyId: source?.company_id ?? '',
      name: source?.name ?? '',
      unitId: source?.unit_id ?? '',
      stock: batch ? toQuantityText(batch.stock) : '',
      // At least one product is required, so the form never starts without a line
      products: source?.items.length
        ? source.items.map((item) => ({
            productId: item.product_id,
            quantity: toQuantityText(item.quantity),
            unitId: item.unit_id,
          }))
        : [{ productId: '', quantity: '', unitId: source?.unit_id ?? '' }],
    },
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'products' })
  const [companyId, unitId, stockText, lines] = useWatch({ control, name: ['companyId', 'unitId', 'stock', 'products'] })

  const stockUnit = units.find((unit) => unit.id === unitId)
  const portionUnits = stockUnit ? units.filter((unit) => isSameUnitKind(unit, stockUnit)) : []
  const stock = parseQuantity(stockText)

  /** What this purchase covers if only this product used it */
  const getCoverage = (line: ProductLine | undefined) => {
    const portionUnit = units.find((unit) => unit.id === line?.unitId)
    const quantity = parseQuantity(line?.quantity ?? '')
    if (!stockUnit || !portionUnit || !(quantity > 0) || !(stock > 0) || !isSameUnitKind(portionUnit, stockUnit)) return null
    const count = Math.floor(Number((stock / convertQuantity(quantity, portionUnit, stockUnit)).toFixed(6)))
    return `Stok ${formatQuantity(stock)} ${stockUnit.value_param} cukup untuk ${formatQuantity(count)} produk`
  }

  const handleCompanyChange = (nextCompanyId: string) => {
    setValue('companyId', nextCompanyId, { shouldValidate: true })
    // Every branch has its own products
    getValues('products').forEach((_, i) => setValue(`products.${i}.productId`, ''))
  }

  const handleUnitChange = (nextUnitId: string) => {
    setValue('unitId', nextUnitId, { shouldValidate: true })
    // Portions keep their unit only if it can still be converted
    const nextUnit = units.find((unit) => unit.id === nextUnitId)
    getValues('products').forEach((line, i) => {
      const lineUnit = units.find((unit) => unit.id === line.unitId)
      if (nextUnit && (!lineUnit || !isSameUnitKind(lineUnit, nextUnit))) {
        setValue(`products.${i}.unitId`, nextUnitId, { shouldValidate: true })
      }
    })
  }

  const handleError = (error: unknown) => {
    const errors = isAxiosError(error)
      ? ((error.response?.data as { errors?: { field: string; message: string }[] } | undefined)?.errors ?? [])
      : []
    let shownOnField = false
    for (const { field, message } of errors) {
      const formField = toFormField(field)
      if (!formField) continue
      setError(formField, { type: 'server', message })
      shownOnField = true
    }
    if (!shownOnField) setFormError(getApiErrorMessage(error))
  }

  const submit = (values: BatchFormValues) => {
    setFormError(null)
    const name = values.name.trim()
    const stock = parseQuantity(values.stock)
    const items = values.products.map((line) => ({
      product_id: line.productId,
      quantity: parseQuantity(line.quantity),
      unit_id: line.unitId,
    }))
    const options = {
      onSuccess: () =>
        onSaved({
          title: batch ? 'Stok masuk berhasil diubah' : 'Stok masuk berhasil dicatat',
          description: `${name} dipakai oleh ${items.length} produk`,
        }),
      onError: handleError,
    }

    if (batch) updateMutation.mutate({ id: batch.id, name, stock, items }, options)
    else {
      createMutation.mutate(
        { company_id: values.companyId || defaultCompanyId, name, unit_id: values.unitId, stock, items },
        options,
      )
    }
  }

  return (
    <DrawerPanel
      open
      onClose={onClose}
      title={batch ? 'Ubah Stok Masuk' : source ? `Belanja Lagi: ${source.name}` : 'Tambah Stok Masuk'}
      description="Catat setiap belanja sebagai stok baru. Stok lama dengan nama yang sama dipakai lebih dulu."
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg border border-[#4e5bd6] bg-[#fdfeff] px-4 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
          >
            Batal
          </button>
          <button
            type="submit"
            form="batch-form"
            disabled={isSaving}
            className="h-10 rounded-lg bg-[#4e5bd6] px-4 text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:bg-[#c7cbe9]"
          >
            {isSaving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </>
      }
    >
      <form id="batch-form" onSubmit={handleSubmit(submit)} className="flex flex-col gap-5 p-4 sm:p-6">
        {(formError || isUnitsError) && (
          <p className="rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">
            {formError ?? 'Daftar satuan gagal dimuat. Tutup lalu buka lagi form ini.'}
          </p>
        )}

        <Controller
          control={control}
          name="companyId"
          rules={{ validate: (value) => (value || defaultCompanyId ? true : 'Cabang wajib diisi') }}
          render={({ field, fieldState }) => (
            <FormField label="Cabang" required helperText={batch ? 'Tidak bisa diubah setelah dibuat' : undefined}>
              <TextField
                {...field}
                select
                onChange={(e) => handleCompanyChange(e.target.value)}
                // The value must be among the options, which load later
                value={companies.length > 0 ? field.value || defaultCompanyId : ''}
                disabled={Boolean(batch) || companies.length === 1}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                sx={fieldSx}
                slotProps={{ htmlInput: { 'aria-label': 'Cabang' } }}
              >
                {companies.map((company) => (
                  <MenuItem key={company.id} value={company.id} sx={{ fontSize: '14px' }}>
                    {branchLabel(company)}
                  </MenuItem>
                ))}
              </TextField>
            </FormField>
          )}
        />

        <Controller
          control={control}
          name="name"
          rules={{ validate: (value) => (value.trim() ? true : 'Nama barang wajib diisi') }}
          render={({ field, fieldState }) => (
            <FormField label="Nama Barang" required>
              <TextField {...field} placeholder="Contoh: Beras" error={!!fieldState.error} helperText={fieldState.error?.message} sx={fieldSx} />
            </FormField>
          )}
        />

        <div className="flex items-start gap-3">
          <Controller
            control={control}
            name="unitId"
            rules={{ required: 'Satuan wajib diisi' }}
            render={({ field, fieldState }) => (
              <FormField label="Satuan" required className="flex-1" helperText={batch ? 'Tidak bisa diubah setelah dibuat' : undefined}>
                <TextField
                  select
                  // The saved unit is not among the options until the list has loaded
                  value={units.length > 0 ? field.value : ''}
                  onChange={(e) => handleUnitChange(e.target.value)}
                  onBlur={field.onBlur}
                  disabled={Boolean(batch)}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  sx={fieldSx}
                  slotProps={{ htmlInput: { 'aria-label': 'Satuan' } }}
                >
                  {units.map((unit) => (
                    <MenuItem key={unit.id} value={unit.id} sx={{ fontSize: '14px' }}>
                      {unit.value_param}
                    </MenuItem>
                  ))}
                </TextField>
              </FormField>
            )}
          />

          <Controller
            control={control}
            name="stock"
            rules={{ validate: validateQuantity }}
            render={({ field, fieldState }) => (
              <FormField label="Jumlah" required className="flex-1">
                <TextField
                  {...field}
                  placeholder="Contoh: 100"
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  sx={fieldSx}
                  slotProps={{ htmlInput: { inputMode: 'decimal' } }}
                />
              </FormField>
            )}
          />
        </div>

        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-semibold text-[#20242d]">
              Dipakai Produk <span className="text-[#d1293d]">*</span>
            </h3>
            <p className="text-xs leading-[1.4] text-[#8f99a7]">
              Pilih minimal 1 produk yang memakai barang ini, lalu isi berapa yang terpakai untuk 1 produk. Produk yang sama
              hanya bisa dipilih sekali.
            </p>
          </div>

          {fields.map((line, i) => {
            const coverage = getCoverage(lines[i])
            const saved = source?.items.find((item) => item.product_id === line.productId)
            return (
              <div key={line.id} className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] bg-[#fafafb] p-3">
                <div className="flex items-start gap-2">
                  <Controller
                    control={control}
                    name={`products.${i}.productId`}
                    rules={{
                      required: 'Produk wajib dipilih',
                      validate: (value, values) =>
                        values.products.findIndex((item) => item.productId === value) === i || 'Produk sudah ada di daftar',
                    }}
                    render={({ field, fieldState }) => (
                      <ProductSelect
                        branchId={companyId || defaultCompanyId}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        error={fieldState.error?.message}
                        excludedIds={lines.filter((_, other) => other !== i).map((item) => item.productId)}
                        initialOption={saved ? { value: saved.product_id, label: saved.product.name } : null}
                      />
                    )}
                  />
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(i)}
                      aria-label={`Hapus produk ${i + 1}`}
                      className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#e9e9ea] bg-white text-[#d1293d] hover:bg-[#fef2f2]"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>

                <div className="flex items-start gap-2">
                  <Controller
                    control={control}
                    name={`products.${i}.quantity`}
                    rules={{ validate: validateQuantity }}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        fullWidth
                        placeholder="Takaran, contoh: 150"
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                        sx={fieldSx}
                        slotProps={{ htmlInput: { inputMode: 'decimal', 'aria-label': `Takaran produk ${i + 1}` } }}
                      />
                    )}
                  />
                  <Controller
                    control={control}
                    name={`products.${i}.unitId`}
                    rules={{ required: 'Pilih satuan' }}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        value={portionUnits.length > 0 ? field.value : ''}
                        select
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                        sx={{ ...fieldSx, width: '128px', flexShrink: 0 }}
                        slotProps={{ htmlInput: { 'aria-label': `Satuan takaran produk ${i + 1}` } }}
                      >
                        {portionUnits.map((unit) => (
                          <MenuItem key={unit.id} value={unit.id} sx={{ fontSize: '14px' }}>
                            {unit.value_param}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                </div>

                {coverage && <p className="text-xs leading-[1.4] text-[#6a7789]">{coverage}</p>}
              </div>
            )
          })}

          <button
            type="button"
            onClick={() => append({ productId: '', quantity: '', unitId })}
            disabled={!unitId}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#4e5bd6] text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc] disabled:cursor-not-allowed disabled:border-[#d0d5dc] disabled:text-[#a6a7ab]"
          >
            <Plus size={16} />
            {unitId ? 'Tambah Produk' : 'Pilih satuan dulu'}
          </button>
        </section>
      </form>
    </DrawerPanel>
  )
}
