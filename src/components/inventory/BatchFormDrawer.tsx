import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { isAxiosError } from 'axios'
import { useState } from 'react'
import { Controller, FormProvider, useForm, useWatch, type Path } from 'react-hook-form'
import { useCreateInventoryBatch, useUpdateInventoryBatch, type InventoryBatch } from '../../api/inventoryBatch'
import { useUnits } from '../../api/unit'
import { branchLabel, useActiveBranch } from '../../hooks/useActiveBranch'
import { getApiErrorMessage } from '../../lib/apiError'
import { parseQuantity, toQuantityText } from '../../utils/quantity'
import DrawerPanel from '../global/DrawerPanel'
import { FormField } from '../global/FormSection'
import { fieldSx } from './fieldStyles'
import { MaterialUnitField } from './MaterialUnitField'
import { validateQuantity, type ProductLine } from './materialUsage'
import { ProductUsageFields } from './ProductUsageFields'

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
  const { isError: isUnitsError } = useUnits()
  const { branches: companies, activeBranch } = useActiveBranch()
  // The branch picked in the sidebar or the only one there is, else the head office
  const defaultCompanyId =
    (activeBranch ?? companies.find((company) => !company.company_cabang))?.id ?? ''
  const createMutation = useCreateInventoryBatch()
  const updateMutation = useUpdateInventoryBatch()
  const isSaving = createMutation.isPending || updateMutation.isPending
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<BatchFormValues>({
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
  const { control, handleSubmit, setError, setValue, getValues } = form
  const [companyId, stockText] = useWatch({ control, name: ['companyId', 'stock'] })

  const handleCompanyChange = (nextCompanyId: string) => {
    setValue('companyId', nextCompanyId, { shouldValidate: true })
    // Every branch has its own products
    getValues('products').forEach((_, i) => setValue(`products.${i}.productId`, ''))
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
      <FormProvider {...form}>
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
            <MaterialUnitField isLocked={Boolean(batch)} />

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

          <ProductUsageFields branchId={companyId || defaultCompanyId} stock={parseQuantity(stockText)} savedItems={source?.items} />
        </form>
      </FormProvider>
    </DrawerPanel>
  )
}
