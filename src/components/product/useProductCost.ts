import { useQuery } from '@tanstack/react-query'
import { useFormState, useWatch, type Control } from 'react-hook-form'
import { productRecipeOptions } from '../../api/product'
import type { ProductFormValues } from '../../pages/product/types'

/** The cost as the form stands now. An estimate = the saved cost, used until the real one can be worked out */
export function useProductCost(control: Control<ProductFormValues>, productId?: string) {
  const [isAuto, typed, extra] = useWatch({ control, name: ['auto_cost', 'cost_price', 'extra_cost'] })
  const { dirtyFields } = useFormState({ control })
  const { data: recipe } = useQuery({ ...productRecipeOptions(productId ?? ''), enabled: Boolean(productId && isAuto) })

  if (!isAuto) return { recipe, cost: typed, isEstimate: false }
  // A stock that was produced keeps what it cost to make, whatever the materials cost now
  if (recipe?.is_produced) return { recipe, cost: typed, isEstimate: Boolean(dirtyFields.auto_cost) }
  const material = recipe?.material_cost ?? null
  return material === null ? { recipe, cost: typed, isEstimate: true } : { recipe, cost: material + extra, isEstimate: false }
}
