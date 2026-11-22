import type { Purchase, PurchaseStatus } from '../../api/purchase'

export const EXPENSE_STATUSES: PurchaseStatus[] = ['Draft', 'Selesai', 'Void']

/** Invoice / receipt: a photo or a PDF, either picked in the form (file) or already stored (url) */
export type ExpenseAttachment = {
  name: string
  /** MIME type, e.g. image/jpeg or application/pdf */
  mimeType: string
  /** Bytes; unknown for a stored file */
  size: number | null
  url: string
  /** Set when the user just picked it, so it can be uploaded */
  file?: File
}

export const isPdfAttachment = (attachment: Pick<ExpenseAttachment, 'mimeType'>) =>
  attachment.mimeType === 'application/pdf'

/** The API only stores the file URL, so the name and type are read from it */
export function attachmentFromUrl(url: string | null): ExpenseAttachment | null {
  if (!url) return null
  const fileName = decodeURIComponent(url.split('?')[0].split('/').pop() || 'invoice')
  const extension = fileName.split('.').pop()?.toLowerCase()
  return {
    name: fileName,
    mimeType: extension === 'pdf' ? 'application/pdf' : `image/${extension === 'jpg' ? 'jpeg' : extension || 'jpeg'}`,
    size: null,
    url,
  }
}

export const getPurchaseTotal = (purchase: Pick<Purchase, 'total_amount'>) => Number(purchase.total_amount) || 0

/** "Rp 245.000" */
export const formatRupiahAmount = (amount: number) => `Rp ${amount.toLocaleString('id-ID')}`

/** "4" for "4.00", "1,5" for "1.50" */
export const formatQuantity = (quantity: string | number) =>
  Number(quantity).toLocaleString('id-ID', { maximumFractionDigits: 2 })
