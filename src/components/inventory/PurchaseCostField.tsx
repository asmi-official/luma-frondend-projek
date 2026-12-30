import { Controller, useFormContext, useWatch } from 'react-hook-form'
import type { InventoryBatch } from '../../api/inventoryBatch'
import { useUnits } from '../../api/unit'
import { formatMoney } from '../../utils/currency'
import { parseQuantity } from '../../utils/quantity'
import { FormField } from '../global/FormSection'
import InfoNote from '../global/InfoNote'
import RupiahInput from '../global/RupiahInput'
import type { BatchFormValues } from './batchForm'

type PurchaseCostFieldProps = {
  /** The batch being corrected */
  batch: InventoryBatch | null
  /** The purchase before this one, to compare the price with */
  previous?: InventoryBatch
}

/** What the receipt says it cost, turned into the price per unit that the cost of the products is worked out from */
export function PurchaseCostField({ batch, previous }: PurchaseCostFieldProps) {
  const { units } = useUnits()
  const { control } = useFormContext<BatchFormValues>()
  const [stockText, totalCost, unitId] = useWatch({ control, name: ['stock', 'totalCost', 'unitId'] })

  if (batch?.po_no) {
    return <InfoNote>{batch.unit_cost === null ? 'Harganya mengikuti PO.' : `Harga ${formatMoney(batch.unit_cost)} per ${batch.unit?.value_param}, diambil dari ${batch.po_no}.`}</InfoNote>
  }

  const stock = parseQuantity(stockText)
  const unitCost = totalCost !== null && stock > 0 ? totalCost / stock : null
  const before = previous?.unit_id === unitId ? previous.unit_cost : null
  return (
    <>
      <Controller
        control={control}
        name="totalCost"
        render={({ field, fieldState }) => (
          <FormField label="Total Belanja" helperText={fieldState.error?.message ?? 'Angka di nota, untuk menghitung modal produk. Boleh kosong. Tidak otomatis masuk Pengeluaran.'}>
            <RupiahInput label="Total Belanja" value={field.value} onChange={field.onChange} placeholder="0" hasError={!!fieldState.error} />
          </FormField>
        )}
      />
      {unitCost !== null && <PriceComparison unit={units.find(({ id }) => id === unitId)?.value_param ?? ''} unitCost={unitCost} before={before} />}
    </>
  )
}

function PriceComparison({ unit, unitCost, before }: { unit: string; unitCost: number; before: number | null }) {
  const difference = before === null ? 0 : unitCost - before
  const change = Math.abs(difference) < 0.01 ? 'Sama' : `${difference > 0 ? 'Naik' : 'Turun'} ${formatMoney(Math.abs(difference))}`
  const color = change === 'Sama' ? 'text-[#20242d]' : difference > 0 ? 'text-[#d1293d]' : 'text-[#149042]'
  const rows = [
    { label: `Harga per 1 ${unit}`, value: formatMoney(unitCost) },
    ...(before === null ? [] : [{ label: 'Belanja sebelumnya', value: formatMoney(before) }, { label: 'Perubahan', value: change, color }]),
  ]
  return (
    <dl className="flex flex-col gap-2.5 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      {rows.map(({ label, value, color: valueColor = 'text-[#20242d]' }) => (
        <div key={label} className="flex justify-between gap-3">
          <dt className="text-[#6a7789]">{label}</dt>
          <dd className={`shrink-0 font-semibold ${valueColor}`}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
