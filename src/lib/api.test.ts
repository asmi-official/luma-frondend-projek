import { AxiosError, type AxiosResponse } from 'axios'
import { describe, expect, it } from 'vitest'
import { getApiErrorMessage } from './apiError'
import { buildListQueryParams } from './queryFilter'

const apiError = (data: unknown) =>
  new AxiosError('failed', undefined, undefined, undefined, { status: 400, data } as AxiosResponse)

describe('getApiErrorMessage', () => {
  it('prefers the field message, then the general one, then the fallback', () => {
    expect(getApiErrorMessage(apiError({ message: 'Validasi gagal', errors: [{ message: 'Email wajib diisi' }] }))).toBe('Email wajib diisi')
    expect(getApiErrorMessage(apiError({ message: 'Validasi gagal' }))).toBe('Validasi gagal')
    expect(getApiErrorMessage(apiError(undefined), 'Coba lagi')).toBe('Coba lagi')
    expect(getApiErrorMessage(new Error('boom'), 'Coba lagi')).toBe('Coba lagi')
  })
})

describe('buildListQueryParams', () => {
  it('sends only what is set, with the filter as JSON', () => {
    expect(buildListQueryParams({ filter: [{ key: 'name', operator: 'like', value: 'kopi' }], page: 1, limit: 10 })).toEqual({
      filter: '[{"key":"name","operator":"like","value":"kopi"}]',
      page: '1',
      limit: '10',
    })
    expect(buildListQueryParams({ filter: [] })).toEqual({})
  })
})
