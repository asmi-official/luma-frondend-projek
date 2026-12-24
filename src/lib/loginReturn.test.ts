import { describe, expect, it } from 'vitest'
import { loginPathFrom, pageAfterLogin } from './loginReturn'

describe('login return', () => {
  it('comes back to the consent page with its request', () => {
    const page = { pathname: '/hubungkan-ai', search: '?request=a.b-c&x=1' }
    const login = loginPathFrom(page)
    expect(pageAfterLogin(login.slice('/login'.length))).toBe('/hubungkan-ai?request=a.b-c&x=1')
  })

  it('starts at the dashboard for other pages and for addresses outside Luma', () => {
    expect(loginPathFrom({ pathname: '/kasir', search: '' })).toBe('/login')
    for (const search of ['', '?next=https://jahat.test', '?next=//jahat.test', '?next=/kasir']) {
      expect(pageAfterLogin(search)).toBe('/dashboard')
    }
  })
})
