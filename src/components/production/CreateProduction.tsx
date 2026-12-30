import TextField from '@mui/material/TextField'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { materialPlanOptions, startProduction, type Production } from '../../api/production'
import type { Product } from '../../api/product'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { applyFieldErrors, getApiErrorMessage } from '../../lib/apiError'
import CountInput from '../global/CountInput'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import { MaterialPlanCard } from './MaterialPlanCard'
import { ProductField } from './ProductField'
import { useProductionAction } from './useProductionAction'

export type PickedProduct = Pick<Product, 'id' | 'name' | 'unit'>

type CreateProductionProps = {
  /** From a Sales Order that is short of this product */
  initial?: { product: PickedProduct; quantity: number }
  onClose: () => void
  onCreated: (production: Production) => void
}

/** Starts a production. Its materials leave the stock at once, so it only starts when there are enough of them */
export function CreateProduction({ initial, onClose, onCreated }: CreateProductionProps) {
  const [product, setProduct] = useState<PickedProduct | null>(initial?.product ?? null)
  const [quantity, setQuantity] = useState(initial?.quantity ?? 0)
  const asked = useDebouncedValue(quantity)
  const { data: plan, error: planError } = useQuery({ ...materialPlanOptions({ product_id: product?.id ?? '', quantity: asked }), enabled: product !== null && asked > 0, retry: 1 })
  const start = useProductionAction(startProduction, onCreated)
  const { register, handleSubmit, setError, clearErrors, formState: { errors } } = useForm({ defaultValues: { worker_name: '' } })

  const isPlanned = plan !== undefined && product !== null && asked === quantity && quantity > 0
  const canStart = isPlanned && plan.materials.length > 0 && plan.max >= quantity

  const submit = handleSubmit(({ worker_name }) => {
    if (!product || !canStart) return
    start.mutate(
      { product_id: product.id, quantity, worker_name: worker_name.trim() },
      {
        onError: (error) => {
          const message = applyFieldErrors(error, (name, text) => {
            if (name !== 'worker_name') return false
            setError(name, { message: text })
            return true
          })
          if (message) setError('root', { message })
        },
      },
    )
  })

  return (
    <FormDrawer
      open
      onClose={onClose}
      title="Buat Produksi"
      width={520}
      onSubmit={(event) => {
        clearErrors()
        void submit(event)
      }}
      submitLabel={start.isPending ? 'Memulai...' : 'Mulai Produksi'}
      isSaving={start.isPending || !canStart}
    >
      <FormErrorMessage message={errors.root?.message ?? (planError ? getApiErrorMessage(planError) : null)} />
      <ProductField value={product} onChange={setProduct} />
      <LabeledField label="Jumlah yang dibuat">
        <CountInput label="Jumlah yang dibuat" unit={product?.unit ?? ''} value={quantity} onChange={setQuantity} max={10_000_000} />
      </LabeledField>
      <LabeledField label="Dikerjakan oleh" error={errors.worker_name?.message}>
        <TextField
          {...register('worker_name', { validate: (name) => name.trim() !== '' || 'Nama yang mengerjakan wajib diisi' })}
          placeholder="Nama yang mengerjakan"
          fullWidth
          sx={dialogInputSx}
          slotProps={{ htmlInput: { maxLength: 100, 'aria-label': 'Dikerjakan oleh' } }}
        />
      </LabeledField>
      {isPlanned && <MaterialPlanCard plan={plan} quantity={quantity} unit={product.unit} />}
    </FormDrawer>
  )
}
