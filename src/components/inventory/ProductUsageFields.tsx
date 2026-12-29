import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { Plus, Trash2 } from 'lucide-react'
import { Controller, useFieldArray, useFormContext, useWatch } from 'react-hook-form'
import type { InventoryBatchItem } from '../../api/inventoryBatch'
import { useUnits } from '../../api/unit'
import { formatQuantity, parseQuantity } from '../../utils/quantity'
import { countPortions, isSameUnitKind } from '../../utils/unit'
import { fieldSx } from './fieldStyles'
import { validateQuantity, type MaterialUsageValues, type ProductLine } from './materialUsage'
import { ProductSelect } from './ProductSelect'

type ProductUsageFieldsProps = {
  /** Only products of this branch can be picked */
  branchId: string
  /** How much comes in, to show how many products it covers */
  stock?: number
  /** Names of the products picked before */
  savedItems?: InventoryBatchItem[]
  quantityPlaceholder?: string
}

/** The products that use a material, and how much one product takes. Reads the form around it */
export function ProductUsageFields({ branchId, stock = 0, savedItems, quantityPlaceholder = 'Takaran, contoh: 150' }: ProductUsageFieldsProps) {
  const { units } = useUnits()
  const { control } = useFormContext<MaterialUsageValues>()
  const { fields, append, remove } = useFieldArray({ control, name: 'products' })
  const [unitId, lines] = useWatch({ control, name: ['unitId', 'products'] })

  const stockUnit = units.find((unit) => unit.id === unitId)
  const portionUnits = stockUnit ? units.filter((unit) => isSameUnitKind(unit, stockUnit)) : []

  /** What this purchase covers if only this product used it */
  const getCoverage = (line: ProductLine | undefined) => {
    const portionUnit = units.find((unit) => unit.id === line?.unitId)
    const count = countPortions(stock, stockUnit, parseQuantity(line?.quantity ?? ''), portionUnit)
    if (!stockUnit || count === null || !(stock > 0)) return null
    return `Stok ${formatQuantity(stock)} ${stockUnit.value_param} cukup untuk ${formatQuantity(count)} produk`
  }

  return (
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
        const saved = savedItems?.find((item) => item.product_id === line.productId)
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
                    branchId={branchId}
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
                    placeholder={quantityPlaceholder}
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
  )
}
