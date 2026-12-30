import { Controller, useController, useWatch, type Control } from 'react-hook-form'
import { convertMinOrder, type ProductFormValues } from '../../pages/product/types'
import { AddPackButton, NEW_PACK, PackFields, packProblem } from '../global/PackFields'

/** The karton a product is also sold in. Its price is asked with the other bulk prices */
export default function ProductPackField({ control }: { control: Control<ProductFormValues> }) {
  const unit = useWatch({ control, name: 'unit' })
  const { field: packOnly } = useController({ control, name: 'is_pack_only' })
  const { field: minOrder } = useController({ control, name: 'min_order' })

  // A minimum of 2 karton must not become 2 botol
  const remove = (pack: ProductFormValues['pack']) => {
    minOrder.onChange(convertMinOrder({ pack, is_pack_only: packOnly.value, min_order: minOrder.value }, false))
    packOnly.onChange(false)
  }
  return (
    <Controller
      control={control}
      name="pack"
      rules={{ validate: (pack) => !pack || (packProblem(pack, unit) ?? true) }}
      render={({ field, fieldState }) =>
        field.value ? (
          <PackFields smallUnit={unit} value={field.value} onChange={field.onChange} onRemove={() => {
            remove(field.value)
            field.onChange(null)
          }} error={fieldState.error?.message} />
        ) : (
          <AddPackButton hint="Tidak wajib. Isi kalau barangnya juga dibeli atau dijual per karton, dus, atau karung." onClick={() => field.onChange(NEW_PACK)} />
        )
      }
    />
  )
}
