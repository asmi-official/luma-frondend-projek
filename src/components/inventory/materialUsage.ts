import { parseQuantity } from '../../utils/quantity'

export type ProductLine = {
  productId: string
  /** Kept as text so the field can be empty while typing */
  quantity: string
  unitId: string
}

/** The part of a form that says what a material is for */
export type MaterialUsageValues = { unitId: string; products: ProductLine[] }

export const validateQuantity = (text: string) => (parseQuantity(text) > 0 ? true : 'Isi angka lebih dari 0')
