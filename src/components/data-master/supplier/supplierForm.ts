import type { Supplier, SupplierPayload } from '../../../api/supplier'

export const EMPTY_SUPPLIER: SupplierPayload = {
  name: '',
  phone: '',
  address: '',
  bank_name: '',
  bank_account_no: '',
  bank_account_name: '',
}

export const savedSupplierValues = (supplier: Supplier): SupplierPayload => ({
  name: supplier.name,
  phone: supplier.phone ?? '',
  address: supplier.address ?? '',
  bank_name: supplier.bank_name ?? '',
  bank_account_no: supplier.bank_account_no ?? '',
  bank_account_name: supplier.bank_account_name ?? '',
})

export const isSupplierField = (field: string): field is keyof SupplierPayload => field in EMPTY_SUPPLIER

const isPhone = (value: string) => /^08\d{7,11}$/.test(value.replace(/[\s-]/g, '').replace(/^\+?62/, '0'))
const isAccountNo = (value: string) => /^\d{5,30}$/.test(value.replace(/[\s.-]/g, ''))

const BANK_LABELS = {
  bank_name: 'Nama bank',
  bank_account_no: 'Nomor rekening',
  bank_account_name: 'Nama pemilik rekening',
} as const

/** The message to show under the field, or true. Same rules as the API: nobody can transfer to half an account */
export function validateSupplierField(field: keyof SupplierPayload, values: SupplierPayload): string | true {
  const value = values[field].trim()
  if (field === 'name') return value !== '' || 'Nama supplier wajib diisi'
  if (field === 'phone') return !value || isPhone(value) || 'Nomor WhatsApp tidak valid, mis. 081234567890'
  if (field === 'address') return true

  const hasAccount = Object.keys(BANK_LABELS).some((key) => values[key as keyof typeof BANK_LABELS].trim())
  if (!value) return !hasAccount || `${BANK_LABELS[field]} wajib diisi`
  return field !== 'bank_account_no' || isAccountNo(value) || 'Nomor rekening harus 5 sampai 30 digit angka'
}
