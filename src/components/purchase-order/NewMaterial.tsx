import TextField from '@mui/material/TextField'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { useUnits } from '../../api/unit'
import { parseQuantity } from '../../utils/quantity'
import FormDrawer from '../global/FormDrawer'
import { FormField } from '../global/FormSection'
import InfoNote from '../global/InfoNote'
import { fieldSx } from '../inventory/fieldStyles'
import { MaterialUnitField } from '../inventory/MaterialUnitField'
import type { MaterialUsageValues } from '../inventory/materialUsage'
import { ProductUsageFields } from '../inventory/ProductUsageFields'
import { hasMaterial, type OrderLine } from './purchaseOrderForm'

type NewMaterialProps = { branchId: string; lines: OrderLine[]; onClose: () => void; onAdd: (line: OrderLine) => void }

/** Something the branch never bought. Inventory needs its unit and products before it can arrive */
export function NewMaterial({ branchId, lines, onClose, onAdd }: NewMaterialProps) {
  const { units } = useUnits()
  const form = useForm<MaterialUsageValues & { name: string }>({
    defaultValues: { name: '', unitId: '', products: [{ productId: '', quantity: '', unitId: '' }] },
  })

  const submit = form.handleSubmit(({ name, unitId, products }) =>
    onAdd({
      name: name.trim(),
      unit: units.find(({ id }) => id === unitId)?.value_param ?? '',
      quantity: 0,
      price: null,
      unit_id: unitId,
      products: products.map((product) => ({ product_id: product.productId, quantity: parseQuantity(product.quantity), unit_id: product.unitId })),
    }),
  )

  return (
    <FormDrawer
      open
      onClose={onClose}
      title="Bahan Baru"
      width={520}
      onSubmit={(event) => {
        // The form of the order is around this one
        event.stopPropagation()
        void submit(event)
      }}
      submitLabel="Pakai di PO"
      isSaving={false}
    >
      <FormProvider {...form}>
        <div className="flex w-full flex-col gap-5">
          <Controller
            control={form.control}
            name="name"
            rules={{
              validate: (name) => {
                if (!name.trim()) return 'Nama bahan wajib diisi'
                return !hasMaterial(lines, name) || 'Bahan ini sudah ada di PO'
              },
            }}
            render={({ field, fieldState }) => (
              <FormField label="Nama Bahan" required>
                <TextField {...field} placeholder="Contoh: Tutup botol 30 ml" error={!!fieldState.error} helperText={fieldState.error?.message} sx={fieldSx} slotProps={{ htmlInput: { maxLength: 255, 'aria-label': 'Nama Bahan' } }} />
              </FormField>
            )}
          />
          <MaterialUnitField />
          <ProductUsageFields branchId={branchId} quantityPlaceholder="Terpakai per produk" />
          <InfoNote title="Cukup diisi sekali.">PO berikutnya tinggal memilih dari daftar, jadi nama bahan tidak dobel.</InfoNote>
        </div>
      </FormProvider>
    </FormDrawer>
  )
}
