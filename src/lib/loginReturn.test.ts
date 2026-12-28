import { describe, expect, it } from 'vitest'
import { loginPathFrom, pageAfterLogin, shopPageAfterLogin } from './loginReturn'

describe('login return', () => {
  it('comes back to the consent page with its request', () => {
    const page = { pathname: '/hubungkan-ai', search: '?request=a.b-c&x=1' }
    const login = loginPathFrom(page)
    expect(pageAfterLogin(login.slice('/login'.length))).toBe('/hubungkan-ai?request=a.b-c&x=1')
  })

  it('comes back to the page of the online shop, and only there', () => {
    const login = loginPathFrom({ pathname: '/toko/keranjang', search: '?toko=1' })
    expect(login).toMatch(/^\/toko\/masuk\?/)
    expect(shopPageAfterLogin(login.slice('/toko/masuk'.length))).toBe('/toko/keranjang?toko=1')
    for (const search of ['', '?next=https://jahat.test', '?next=//jahat.test', '?next=/tokopalsu', '?next=/dashboard']) {
      expect(shopPageAfterLogin(search)).toBe('/toko')
    }
  })

  it('starts at the dashboard for other pages and for addresses outside Luma', () => {
    expect(loginPathFrom({ pathname: '/kasir', search: '' })).toBe('/login')
    for (const search of ['', '?next=https://jahat.test', '?next=//jahat.test', '?next=/kasir']) {
      expect(pageAfterLogin(search)).toBe('/dashboard')
    }
  })
})
