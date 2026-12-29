import { describe, expect, it } from 'vitest'
import { EMPTY_SUPPLIER, validateSupplierField } from './supplierForm'

describe('validateSupplierField', () => {
  const values = { ...EMPTY_SUPPLIER, name: 'Sumber Wangi' }

  it('only needs a name', () => {
    expect(validateSupplierField('name', EMPTY_SUPPLIER)).toBe('Nama supplier wajib diisi')
    expect(validateSupplierField('name', values)).toBe(true)
    expect(validateSupplierField('phone', values)).toBe(true)
    expect(validateSupplierField('bank_name', values)).toBe(true)
  })

  it('accepts the usual ways to write a mobile number', () => {
    for (const phone of ['081234567890', '+62 812-3456-7890']) expect(validateSupplierField('phone', { ...values, phone })).toBe(true)
    expect(validateSupplierField('phone', { ...values, phone: '12345' })).not.toBe(true)
  })

  it('asks for the whole bank account once a part is filled in', () => {
    const partial = { ...values, bank_name: 'BCA' }
    expect(validateSupplierField('bank_account_no', partial)).toBe('Nomor rekening wajib diisi')
    expect(validateSupplierField('bank_account_name', partial)).toBe('Nama pemilik rekening wajib diisi')
    expect(validateSupplierField('bank_account_no', { ...partial, bank_account_no: '12a' })).not.toBe(true)
    expect(validateSupplierField('bank_account_no', { ...partial, bank_account_no: '123 456-7890' })).toBe(true)
  })
})
