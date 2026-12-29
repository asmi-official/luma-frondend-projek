import type { Purchase, PurchaseStatus } from '../../api/purchase'

export const EXPENSE_STATUSES: PurchaseStatus[] = ['Draft', 'Selesai', 'Void']

/** Invoice / receipt: a photo or a PDF, either picked in the form (file) or already stored (url) */
// Invoice files use the app-wide attachment helpers
export type { Attachment as ExpenseAttachment } from '../../utils/attachment'
export { attachmentFromUrl, isPdfAttachment } from '../../utils/attachment'

export const getPurchaseTotal = (purchase: Pick<Purchase, 'total_amount'>) => Number(purchase.total_amount) || 0

/** "Rp 245.000", and "-Rp 245.000" for money that came back */
export const formatRupiahAmount = (amount: number) => `${amount < 0 ? '-' : ''}Rp ${Math.abs(amount).toLocaleString('id-ID')}`

/** "4" for "4.00", "1,5" for "1.50" */
export const formatQuantity = (quantity: string | number) =>
  Number(quantity).toLocaleString('id-ID', { maximumFractionDigits: 2 })
