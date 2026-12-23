import { describe, expect, it } from 'vitest'
import { canOpenPath } from './menuAccess'

describe('canOpenPath', () => {
  it('lets the owner open everything', () => {
    expect(canOpenPath(null, '/luma-ai/analis')).toBe(true)
  })

  it('limits an employee to the menus of their role, including the pages under them', () => {
    const menus = ['Karyawan', 'Kategori']
    expect(canOpenPath(menus, '/karyawan/123/update')).toBe(true)
    expect(canOpenPath(menus, '/data-master/kategori')).toBe(true)
    expect(canOpenPath(menus, '/data-master/role-pengguna')).toBe(false)
    expect(canOpenPath(menus, '/product')).toBe(false)
    expect(canOpenPath(['Luma AI'], '/dashboard')).toBe(true)
  })
})
