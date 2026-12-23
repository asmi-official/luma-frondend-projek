/**
 * TEMPORARY dummy data so the Kasir page can be previewed without the backend.
 * Turn it off with USE_KASIR_DUMMY_DATA = false; delete this file and src/assets/kasir-dummy once real data is used.
 */
import type { Product } from '../../api/product'
import type { ProductCategoryOption } from '../../api/productCategory'
import americano from '../../assets/kasir-dummy/americano.jpg'
import avocadoToast from '../../assets/kasir-dummy/avocado-toast.jpg'
import bananaCake from '../../assets/kasir-dummy/banana-cake.jpg'
import cappucino from '../../assets/kasir-dummy/cappucino.jpg'
import caramelLatte from '../../assets/kasir-dummy/caramel-latte.jpg'
import chocoHazelnut from '../../assets/kasir-dummy/choco-hazelnut.jpg'
import coldBrew from '../../assets/kasir-dummy/cold-brew.jpg'
import cookiesCream from '../../assets/kasir-dummy/cookies-cream.jpg'
import croissantButter from '../../assets/kasir-dummy/croissant-butter.jpg'
import flatWhite from '../../assets/kasir-dummy/flat-white.jpg'
import mocha from '../../assets/kasir-dummy/mocha.jpg'
import strawberrySoda from '../../assets/kasir-dummy/strawberry-soda.jpg'

export const USE_KASIR_DUMMY_DATA = true

export const DUMMY_CATEGORIES: ProductCategoryOption[] = [
  { value: 'dummy-kopi', label: 'Kopi' },
  { value: 'dummy-non-kopi', label: 'Non Kopi' },
  { value: 'dummy-makanan', label: 'Makanan' },
  { value: 'dummy-snack', label: 'Snack' },
]

/** Today's figures for the status bar */
export const DUMMY_TODAY_SUMMARY = { total: 2_847_000, count: 47 }

type DummySeed = [name: string, description: string, categoryId: string, price: number, photo: string, stock?: number]

const SEEDS: DummySeed[] = [
  ['Americano', 'Espresso + air panas', 'dummy-kopi', 28_000, americano],
  ['Cappucino', 'Espresso + susu berbusa', 'dummy-kopi', 32_000, cappucino],
  ['Caramel Latte', 'Espresso + susu + karamel', 'dummy-kopi', 35_000, caramelLatte],
  ['Cold Brew', 'Kopi seduh dingin', 'dummy-kopi', 30_000, coldBrew],
  ['Flat White', 'Ristretto + microfoam', 'dummy-kopi', 33_000, flatWhite],
  ['Mocha', 'Espresso + coklat + susu', 'dummy-kopi', 36_000, mocha],
  ['Choco Hazelnut', 'Dark choco + hazelnut', 'dummy-non-kopi', 33_000, chocoHazelnut],
  ['Strawberry Soda', 'Soda buah segar', 'dummy-non-kopi', 30_000, strawberrySoda],
  ['Croissant Butter', 'Lapis mentega premium', 'dummy-makanan', 22_000, croissantButter, 5],
  ['Banana Cake', 'Moist & lembut', 'dummy-snack', 25_000, bananaCake],
  ['Cookies & Cream', 'Oreo cheesecake cookies', 'dummy-snack', 18_000, cookiesCream],
  // Out of stock, to preview the "Stok habis" state
  ['Avocado Toast', 'Alpukat smash + rye bread', 'dummy-makanan', 32_000, avocadoToast, 0],
]

const NOW = new Date().toISOString()

export const DUMMY_PRODUCTS: Product[] = SEEDS.map(([name, description, categoryId, price, photo, stock = 50], index) => ({
  id: `dummy-${index + 1}`,
  sku: `DMY-${String(index + 1).padStart(3, '0')}`,
  name,
  category: DUMMY_CATEGORIES.find((category) => category.value === categoryId)?.label ?? '',
  category_id: categoryId,
  unit: 'pcs',
  cost_price: String(Math.round(price * 0.4)),
  sell_price: String(price),
  stock,
  description,
  promo_id: null,
  promo_discount: null,
  active: true,
  photo_id: null,
  photo_url: photo,
  user_id: 'dummy',
  owner_id: null,
  company_id: null,
  created_at: NOW,
  created_by: 'dummy',
  updated_at: NOW,
  updated_by: 'dummy',
  deleted_at: null,
  deleted_by: null,
}))

/** Same search (name/description) and category filter the API would apply */
export function filterDummyProducts(search: string, categoryId: string | null) {
  const keyword = search.toLowerCase()
  return DUMMY_PRODUCTS.filter(
    (product) =>
      (!categoryId || product.category_id === categoryId) &&
      (!keyword ||
        product.name.toLowerCase().includes(keyword) ||
        (product.description ?? '').toLowerCase().includes(keyword)),
  )
}
