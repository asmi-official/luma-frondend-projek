import { describe, expect, it } from 'vitest'
import { validateSupplierField } from './supplierForm'

describe('validateSupplierField', () => {
  it('needs everything but the email', () => {
    expect(validateSupplierField('name', ' ')).toBe('Nama supplier wajib diisi')
    expect(validateSupplierField('contact_name', '')).toBe('Nama penanggung jawab wajib diisi')
    expect(validateSupplierField('phone', '')).toBe('Nomor WhatsApp wajib diisi')
    expect(validateSupplierField('address', '')).toBe('Alamat wajib diisi')
    expect(validateSupplierField('bank_name', '')).toBe('Nama bank wajib diisi')
    expect(validateSupplierField('email', '')).toBe(true)
  })

  it('accepts the usual ways to write a mobile number', () => {
    for (const phone of ['081234567890', '+62 812-3456-7890']) expect(validateSupplierField('phone', phone)).toBe(true)
    expect(validateSupplierField('phone', '12345')).not.toBe(true)
  })

  it('accepts any email provider', () => {
    for (const email of ['toko@gmail.com', 'sales@sumberwangi.co.id']) expect(validateSupplierField('email', email)).toBe(true)
    expect(validateSupplierField('email', 'toko@gmail')).toBe('Format email tidak valid')
  })

  it('accepts an account number with separators', () => {
    expect(validateSupplierField('bank_account_no', '123 456-7890')).toBe(true)
    expect(validateSupplierField('bank_account_no', '12a')).not.toBe(true)
  })
})
