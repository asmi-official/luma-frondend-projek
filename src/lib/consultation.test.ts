import { describe, expect, it } from 'vitest'
import { consultationUrl } from './consultation'

const messageOf = (url: string) => new URL(url).searchParams.get('text')

describe('consultationUrl', () => {
  it('introduces the sender, also when the name has special characters', () => {
    const url = consultationUrl('Rina & Budi', 'Kopi #1')
    expect(url).toMatch(/^https:\/\/wa\.me\/62\d{9,13}\?text=/)
    expect(messageOf(url)).toBe('Halo Luma, saya Rina & Budi dari Kopi #1. Saya ingin konsultasi pembuatan aplikasi yang terhubung ke Luma.')
  })

  it('leaves out what is not known yet', () => {
    expect(messageOf(consultationUrl())).toBe('Halo Luma. Saya ingin konsultasi pembuatan aplikasi yang terhubung ke Luma.')
  })
})
