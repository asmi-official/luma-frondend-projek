import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { isAxiosError } from 'axios'
import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Controller, useFieldArray, useForm, useWatch, type Path } from 'react-hook-form'
import { useCreateIngredient, useUpdateIngredient, type Ingredient } from '../../api/ingredient'
import { useProducts } from '../../api/product'
import { useUnits } from '../../api/unit'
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

type IngredientFormValues = {
  name: string
  unitId: string
  stock: string
  products: ProductLine[]
}

/** Backend validation field -> form field, e.g. products[0].unit_id -> products.0.unitId */
function toFormField(field: string): Path<IngredientFormValues> | null {
  if (field === 'name' || field === 'stock') return field
  if (field === 'unit_id') return 'unitId'
  const match = field.match(/^products\[(\d+)\]\.(product_id|quantity|unit_id)$/)
  if (!match) return null
  const key = { product_id: 'productId', quantity: 'quantity', unit_id: 'unitId' }[match[2]] as keyof ProductLine
  return `products.${Number(match[1])}.${key}`
}

const validateQuantity = (text: string) => (parseQuantity(text) > 0 ? true : 'Isi angka lebih dari 0')

/** One product of the ingredient: which product, and how much a single sale of it takes */
function ProductSelect({
  value,
  onChange,
  onBlur,
  error,
  initialOption,
}: {
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  error?: string
  initialOption: SearchableSelectOption | null
}) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search.trim())
  const { data, isFetching } = useProducts({
    search: debouncedSearch || undefined,
    sort: 'name',
    order: 'asc',
    limit: PRODUCT_SEARCH_LIMIT,
  })

  return (
    <SearchableSelect
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      options={(data?.data ?? []).map((product) => ({ value: product.id, label: product.name }))}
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

type IngredientFormDrawerProps = {
  /** The ingredient to edit; null for a new one */
  ingredient: Ingredient | null
  onClose: () => void
  onSaved: (message: { title: string; description: string }) => void
}

/** Ingredient form: name, unit, opening stock, and the products that use it. Mount it only while it is open. */
export default function IngredientFormDrawer({ ingredient, onClose, onSaved }: IngredientFormDrawerProps) {
  const { units, isError: isUnitsError } = useUnits()
  const createMutation = useCreateIngredient()
  const updateMutation = useUpdateIngredient()
  const isSaving = createMutation.isPending || updateMutation.isPending
  const [formError, setFormError] = useState<string | null>(null)

  const { control, handleSubmit, setError, setValue, getValues } = useForm<IngredientFormValues>({
    defaultValues: {
      name: ingredient?.name ?? '',
      unitId: ingredient?.unit_id ?? '',
      stock: '',
      products: (ingredient?.products ?? []).map((item) => ({
        productId: item.product_id,
        quantity: toQuantityText(item.quantity),
        unitId: item.unit_id,
      })),
    },
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'products' })
  const [unitId, stockText, lines] = useWatch({ control, name: ['unitId', 'stock', 'products'] })

  const stockUnit = units.find((unit) => unit.id === unitId)
  const portionUnits = stockUnit ? units.filter((unit) => isSameUnitKind(unit, stockUnit)) : []
  const stock = ingredient ? ingredient.stock : parseQuantity(stockText)

  /** "Cukup untuk 666 porsi": what the stock covers if only this product were sold */
  const getCoverage = (line: ProductLine | undefined) => {
    const portionUnit = units.find((unit) => unit.id === line?.unitId)
    const quantity = parseQuantity(line?.quantity ?? '')
    if (!stockUnit || !portionUnit || !(quantity > 0) || !(stock > 0) || !isSameUnitKind(portionUnit, stockUnit)) return null
    const count = Math.floor(Number((stock / convertQuantity(quantity, portionUnit, stockUnit)).toFixed(6)))
    return `Stok ${formatQuantity(stock)} ${stockUnit.value_param} cukup untuk ${formatQuantity(count)} kali terjual`
  }

  const handleUnitChange = (nextUnitId: string) => {
    setValue('unitId', nextUnitId, { shouldValidate: true })
    // Portions keep their unit only if it can still be converted
    const nextUnit = units.find((unit) => unit.id === nextUnitId)
    getValues('products').forEach((line, i) => {
      const lineUnit = units.find((unit) => unit.id === line.unitId)
      if (nextUnit && (!lineUnit || !isSameUnitKind(lineUnit, nextUnit))) setValue(`products.${i}.unitId`, nextUnitId)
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

  const submit = (values: IngredientFormValues) => {
    setFormError(null)
    const name = values.name.trim()
    const products = values.products.map((line) => ({
      product_id: line.productId,
      quantity: parseQuantity(line.quantity),
      unit_id: line.unitId,
    }))
    const options = {
      onSuccess: () =>
        onSaved({
          title: ingredient ? 'Bahan berhasil diubah' : 'Bahan berhasil ditambahkan',
          description: products.length > 0 ? `${name} dipakai oleh ${products.length} produk` : `${name} belum dipakai produk mana pun`,
        }),
      onError: handleError,
    }

    if (ingredient) updateMutation.mutate({ id: ingredient.id, name, products }, options)
    else createMutation.mutate({ name, unit_id: values.unitId, stock: values.stock ? parseQuantity(values.stock) : 0, products }, options)
  }

  return (
    <DrawerPanel
      open
      onClose={onClose}
      title={ingredient ? 'Ubah Bahan' : 'Tambah Bahan'}
      description="Setiap kali produknya terjual di Kasir, stok bahan ini otomatis berkurang sesuai takarannya."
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
            form="ingredient-form"
            disabled={isSaving}
            className="h-10 rounded-lg bg-[#4e5bd6] px-4 text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:bg-[#c7cbe9]"
          >
            {isSaving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </>
      }
    >
      <form id="ingredient-form" onSubmit={handleSubmit(submit)} className="flex flex-col gap-5 p-6">
        {(formError || isUnitsError) && (
          <p className="rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">
            {formError ?? 'Daftar satuan gagal dimuat. Tutup lalu buka lagi form ini.'}
          </p>
        )}

        <Controller
          control={control}
          name="name"
          rules={{ validate: (value) => (value.trim() ? true : 'Nama bahan wajib diisi') }}
          render={({ field, fieldState }) => (
            <FormField label="Nama Bahan" required>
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
              <FormField label="Satuan Stok" required className="flex-1" helperText={ingredient && 'Tidak bisa diubah setelah dibuat'}>
                <TextField
                  select
                  // The saved unit is not among the options until the list has loaded
                  value={units.length > 0 ? field.value : ''}
                  onChange={(e) => handleUnitChange(e.target.value)}
                  onBlur={field.onBlur}
                  disabled={Boolean(ingredient)}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  sx={fieldSx}
                  slotProps={{ htmlInput: { 'aria-label': 'Satuan stok' } }}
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

          {ingredient ? (
            <FormField label="Stok Saat Ini" className="flex-1" helperText="Ubah lewat Sesuaikan Stok">
              <TextField value={`${formatQuantity(ingredient.stock)} ${ingredient.unit?.value_param ?? ''}`} disabled sx={fieldSx} />
            </FormField>
          ) : (
            <Controller
              control={control}
              name="stock"
              rules={{ validate: (value) => (!value || parseQuantity(value) >= 0 ? true : 'Jumlah tidak valid') }}
              render={({ field, fieldState }) => (
                <FormField label="Stok Awal" className="flex-1">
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
          )}
        </div>

        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-semibold text-[#20242d]">Dipakai Produk</h3>
            <p className="text-xs leading-[1.4] text-[#8f99a7]">
              Pilih produk yang memakai bahan ini, lalu isi berapa yang terpakai setiap 1 produk terjual.
            </p>
          </div>

          {fields.map((line, i) => {
            const coverage = getCoverage(lines[i])
            const saved = ingredient?.products.find((item) => item.product_id === line.productId)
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
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        error={fieldState.error?.message}
                        initialOption={saved ? { value: saved.product_id, label: saved.product.name } : null}
                      />
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    aria-label={`Hapus produk ${i + 1}`}
                    className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#e9e9ea] bg-white text-[#d1293d] hover:bg-[#fef2f2]"
                  >
                    <Trash2 size={16} />
                  </button>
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
            {unitId ? 'Tambah Produk' : 'Pilih satuan stok dulu'}
          </button>
        </section>
      </form>
    </DrawerPanel>
  )
}
