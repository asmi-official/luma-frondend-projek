import type { Supplier, SupplierPayload } from '../../../api/supplier'

export const EMPTY_SUPPLIER: SupplierPayload = {
  name: '',
  contact_name: '',
  phone: '',
  email: '',
  address: '',
  bank_name: '',
  bank_account_no: '',
  bank_account_name: '',
  active: true,
}

/** Every field but the switch */
export type SupplierTextField = Exclude<keyof SupplierPayload, 'active'>

export const savedSupplierValues = (supplier: Supplier): SupplierPayload => ({
  name: supplier.name,
  contact_name: supplier.contact_name,
  phone: supplier.phone,
  email: supplier.email ?? '',
  address: supplier.address,
  bank_name: supplier.bank_name,
  bank_account_no: supplier.bank_account_no,
  bank_account_name: supplier.bank_account_name,
  active: supplier.active,
})

export const isSupplierField = (field: string): field is keyof SupplierPayload => field in EMPTY_SUPPLIER

const isPhone = (value: string) => /^08\d{7,11}$/.test(value.replace(/[\s-]/g, '').replace(/^\+?62/, '0'))
const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value)
const isAccountNo = (value: string) => /^\d{5,30}$/.test(value.replace(/[\s.-]/g, ''))

const REQUIRED_LABELS: Record<Exclude<SupplierTextField, 'email'>, string> = {
  name: 'Nama supplier',
  contact_name: 'Nama penanggung jawab',
  phone: 'Nomor WhatsApp',
  address: 'Alamat',
  bank_name: 'Nama bank',
  bank_account_no: 'Nomor rekening',
  bank_account_name: 'Nama pemilik rekening',
}

/** The message to show under the field, or true. Same rules as the API: a purchase order needs a person and an account */
export function validateSupplierField(field: SupplierTextField, rawValue: string): string | true {
  const value = rawValue.trim()
  if (field === 'email') return !value || isEmail(value) || 'Format email tidak valid'
  if (!value) return `${REQUIRED_LABELS[field]} wajib diisi`
  if (field === 'phone') return isPhone(value) || 'Nomor WhatsApp tidak valid, mis. 081234567890'
  if (field === 'bank_account_no') return isAccountNo(value) || 'Nomor rekening harus 5 sampai 30 digit angka'
  return true
}
