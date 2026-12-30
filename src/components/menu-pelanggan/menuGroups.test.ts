import { describe, expect, it } from 'vitest'
import type { MenuProduct } from '../../api/customerMenu'
import { groupMenu } from './menuGroups'

const product = (name: string, category: string, description: string | null = null): MenuProduct => ({
  id: name, name, category, description, photo_url: null, normal_price: 1000, price: 1000, promo: null, is_available: true,
})
const products = [product('Bakso', 'Makanan', 'Kuah sapi'), product('Es Teh', 'Minuman'), product('Kopi Susu', 'Minuman')]
const shown = (search: string, category: string | null) =>
  groupMenu(products, search, category).map((group) => [group.category, ...group.products.map((item) => item.name)])

describe('customer menu', () => {
  it('groups the products by category', () => {
    expect(shown('', null)).toEqual([['Makanan', 'Bakso'], ['Minuman', 'Es Teh', 'Kopi Susu']])
  })

  it('searches the name and the description, inside the picked category', () => {
    expect(shown(' SAPI ', null)).toEqual([['Makanan', 'Bakso']])
    expect(shown('kopi', 'Minuman')).toEqual([['Minuman', 'Kopi Susu']])
    expect(shown('kopi', 'Makanan')).toEqual([])
  })
})
