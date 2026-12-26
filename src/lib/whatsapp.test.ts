import { describe, expect, it } from 'vitest'
import { whatsappUrl } from './whatsapp'

describe('whatsappUrl', () => {
  it('turns every way of writing an Indonesian number into the international one', () => {
    for (const phone of ['081234567890', '+62 812-3456-7890', '6281234567890']) {
      expect(whatsappUrl(phone, 'Halo & hai')).toBe('https://wa.me/6281234567890?text=Halo%20%26%20hai')
    }
  })

  it('has no chat for an empty number or a landline', () => {
    for (const phone of [null, '', '0711123456', '123']) expect(whatsappUrl(phone, 'Halo')).toBeNull()
  })
})
