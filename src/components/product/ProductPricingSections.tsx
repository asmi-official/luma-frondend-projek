import { useWatch, type Control } from 'react-hook-form'
import type { Selling } from '../../api/businessType'
import type { ProductFormValues } from '../../pages/product/types'
import { CurrencyField, FormField, SectionCard } from './ProductFormFields'

const ROW = 'flex flex-col items-start gap-4 sm:flex-row sm:gap-3.5'

type SectionProps = { control: Control<ProductFormValues> }

function CostField({ control }: SectionProps) {
  return (
    <CurrencyField
      control={control}
      name="cost_price"
      label="Harga Beli (Modal)"
      required
      rules={{
        required: 'Harga beli wajib diisi',
        min: { value: 1, message: 'Harga beli wajib diisi' },
      }}
    />
  )
}

function UnitField({ control }: SectionProps) {
  return (
    <FormField
      control={control}
      name="unit"
      label="Satuan"
      placeholder="pcs / porsi / gelas"
      required
      rules={{ required: 'Satuan wajib diisi' }}
    />
  )
}

function BulkPriceField({ control, required }: SectionProps & { required: boolean }) {
  const unit = useWatch({ control, name: 'unit' })
  return (
    <CurrencyField
      control={control}
      name="bulk_price"
      label="Harga Partai"
      required={required}
      help={`Harga per ${unit || 'satuan'} untuk pesanan usaha lain`}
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

function MinOrderField({ control, required }: SectionProps & { required: boolean }) {
  const unit = useWatch({ control, name: 'unit' })
  return (
    <FormField
      control={control}
      name="min_order"
      label="Minimal Order"
      placeholder="0"
      type="number"
      required={required}
      suffix={unit || undefined}
      rules={countRules('Minimal order', required)}
    />
  )
}

function LeadTimeField({ control, required }: SectionProps & { required: boolean }) {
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

function DirectSection({ control }: SectionProps) {
  return (
    <SectionCard title="Harga & Stok">
      <div className={ROW}>
        <CostField control={control} />
        <CurrencyField
          control={control}
          name="sell_price"
          label="Harga Jual"
          required
          rules={{
            required: 'Harga jual wajib diisi',
            min: { value: 1, message: 'Harga jual wajib diisi' },
          }}
        />
      </div>
      <div className="flex items-start gap-3.5">
        <FormField
          control={control}
          name="stock"
          label="Stok Awal"
          placeholder="0"
          type="number"
          required
          rules={{
            required: 'Stok awal wajib diisi',
            min: { value: 0, message: 'Stok awal tidak boleh negatif' },
          }}
        />
        <UnitField control={control} />
      </div>
    </SectionCard>
  )
}

/** Prices and amounts, following what the branch does: sells directly, supplies other businesses, or both */
export default function ProductPricingSections({ control, selling }: SectionProps & { selling: Selling }) {
  if (!selling.direct) {
    return (
      <SectionCard title="Harga & Minimal Order">
        <div className={ROW}>
          <CostField control={control} />
          <BulkPriceField control={control} required />
        </div>
        <div className="flex items-start gap-3.5">
          <MinOrderField control={control} required />
          <UnitField control={control} />
        </div>
        <LeadTimeField control={control} required />
      </SectionCard>
    )
  }

  return (
    <>
      <DirectSection control={control} />
      {selling.supply && (
        // Optional here, so a product that is only sold directly can still be saved
        <SectionCard title="Pesanan Supply Chain">
          <div className={ROW}>
            <BulkPriceField control={control} required={false} />
            <MinOrderField control={control} required={false} />
          </div>
          <LeadTimeField control={control} required={false} />
        </SectionCard>
      )}
    </>
  )
}
