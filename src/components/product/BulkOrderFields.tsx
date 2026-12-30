import type { ReactNode } from 'react'
import { useController, useWatch, type Control } from 'react-hook-form'
import { convertMinOrder, type ProductFormValues } from '../../pages/product/types'
import { formatMoney } from '../../utils/currency'
import { capitalize } from '../../utils/pack'
import LabeledField from '../global/LabeledField'
import SegmentedChoice from '../global/SegmentedChoice'
import { CurrencyField, FormField } from './ProductFormFields'

const ROW = 'flex w-full flex-col items-start gap-4 sm:flex-row sm:gap-3.5'

type FieldProps = { control: Control<ProductFormValues>; required: boolean }

/** What other businesses pay and how they may order: per unit, per karton, or both */
export default function BulkOrderFields({ control, required, children }: FieldProps & { /** Below the prices */ children?: ReactNode }) {
  const [pack, isPackOnly, unit] = useWatch({ control, name: ['pack', 'is_pack_only', 'unit'] })
  return (
    <>
      {pack && <PackChoice control={control} />}
      <div className={ROW}>
        {pack && <PackPriceField control={control} required={required} />}
        {!(pack && isPackOnly) && <BulkPriceField control={control} required={required} />}
      </div>
      {children}
      <div className={ROW}>
        <MinOrderField control={control} required={required} />
        <LeadTimeField control={control} required={required} />
      </div>
      {pack && isPackOnly && (
        <p className="w-full rounded-lg bg-[#fafafb] px-3 py-2.5 text-xs leading-[1.5] text-[#6a7789]">
          Customer tidak bisa memesan {unit || 'satuan'} lepas. Kasir tetap menjual per {unit || 'satuan'}.
        </p>
      )}
    </>
  )
}

function PackChoice({ control }: Pick<FieldProps, 'control'>) {
  const [pack, unit] = useWatch({ control, name: ['pack', 'unit'] })
  const { field: packOnly } = useController({ control, name: 'is_pack_only' })
  const { field: minOrder } = useController({ control, name: 'min_order' })
  const name = capitalize(pack!.unit)

  const change = (isPackOnly: boolean) => {
    minOrder.onChange(convertMinOrder({ pack, is_pack_only: packOnly.value, min_order: minOrder.value }, isPackOnly))
    packOnly.onChange(isPackOnly)
  }

  return (
    <LabeledField label="Usaha lain boleh membeli per">
      <SegmentedChoice
        label="Usaha lain boleh membeli per"
        options={[{ value: 'pack', label: `${name} saja` }, { value: 'both', label: `${name} atau ${unit || 'satuan'}` }]}
        value={packOnly.value ? 'pack' : 'both'}
        onChange={(choice) => change(choice === 'pack')}
      />
    </LabeledField>
  )
}

function PackPriceField({ control, required }: FieldProps) {
  const [pack, price, bulkPrice, isPackOnly, unit] = useWatch({ control, name: ['pack', 'pack_price', 'bulk_price', 'is_pack_only', 'unit'] })
  const { unit: name, size } = pack!
  const perUnit = size > 1 && price > 0 ? price / size : 0
  const cheaper = isPackOnly ? 0 : bulkPrice - perUnit
  const help = perUnit > 0 ? `Jadi ${formatMoney(perUnit)} per ${unit || 'satuan'}${bulkPrice > 0 && cheaper >= 1 ? `, lebih murah ${formatMoney(cheaper)}` : ''}` : undefined
  return (
    <CurrencyField
      control={control}
      name="pack_price"
      label={`Harga per ${name}`}
      required={required}
      help={help}
      rules={required ? { min: { value: 1, message: `Harga per ${name} wajib diisi` } } : undefined}
    />
  )
}

function BulkPriceField({ control, required }: FieldProps) {
  const [unit, pack] = useWatch({ control, name: ['unit', 'pack'] })
  return (
    <CurrencyField
      control={control}
      name="bulk_price"
      label={pack ? `Harga per ${unit || 'satuan'}` : 'Harga Partai'}
      required={required}
      help={pack ? undefined : `Harga per ${unit || 'satuan'} untuk pesanan usaha lain`}
      rules={required ? { min: { value: 1, message: 'Harga partai wajib diisi' } } : undefined}
    />
  )
}

/** Whole number of at least 1; may stay empty unless the product is only sold in bulk */
const countRules = (label: string, required: boolean) => ({
  required: required && `${label} wajib diisi`,
  validate: (value: unknown) =>
    value === '' || (Number.isInteger(Number(value)) && Number(value) >= 1) || `${label} harus bilangan bulat, minimal 1`,
})

function MinOrderField({ control, required }: FieldProps) {
  const [unit, pack, isPackOnly] = useWatch({ control, name: ['unit', 'pack', 'is_pack_only'] })
  return (
    <FormField
      control={control}
      name="min_order"
      label="Minimal Order"
      placeholder="0"
      type="number"
      required={required}
      suffix={(pack && isPackOnly ? pack.unit : unit) || undefined}
      rules={countRules('Minimal order', required)}
    />
  )
}

function LeadTimeField({ control, required }: FieldProps) {
  return (
    <FormField
      control={control}
      name="lead_time_days"
      label="Lama Pengerjaan"
      placeholder="0"
      type="number"
      required={required}
      suffix="hari"
      help="Perkiraan dari pesanan masuk sampai siap dikirim"
      rules={countRules('Lama pengerjaan', required)}
    />
  )
}
