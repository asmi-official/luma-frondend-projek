import { isAxiosError } from 'axios'
import { useState } from 'react'
import type { UseFormSetError } from 'react-hook-form'
import { useCreateInventoryBatch, useUpdateInventoryBatch, type InventoryBatch } from '../../api/inventoryBatch'
import { getApiErrorMessage } from '../../lib/apiError'
import { parseQuantity } from '../../utils/quantity'
import { toFormField, type BatchFormValues } from './batchForm'

type SaveBatchOptions = {
  /** null = a new purchase */
  batch: InventoryBatch | null
  /** Used while no branch is picked */
  defaultCompanyId: string
  setError: UseFormSetError<BatchFormValues>
  onSaved: (message: { title: string; description: string }) => void
}

/** Sends the form, and puts what the server refuses at the field it is about */
export function useSaveBatch({ batch, defaultCompanyId, setError, onSaved }: SaveBatchOptions) {
  const createMutation = useCreateInventoryBatch()
  const updateMutation = useUpdateInventoryBatch()
  const [formError, setFormError] = useState<string | null>(null)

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

    if (batch) {
      // The price of a batch from a purchase order is that of the order
      const cost = batch.po_no ? {} : { total_cost: values.totalCost }
      updateMutation.mutate({ id: batch.id, name, stock, ...cost, items }, options)
    } else {
      createMutation.mutate(
        { company_id: values.companyId || defaultCompanyId, name, unit_id: values.unitId, stock, total_cost: values.totalCost, items },
        options,
      )
    }
  }

  return { submit, formError, isSaving: createMutation.isPending || updateMutation.isPending }
}
