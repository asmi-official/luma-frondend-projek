import type { PaymentMethodItem } from '../../api/paymentMethod'
import type { Product } from '../../api/product'
import type { Promo } from '../../api/promo'
import { calculatePromoPrice, formatPromoDiscount } from '../data-master/event-promo/format'

/** The running promo that makes a product cheaper */
export type ProductPromo = {
  name: string
  /** Short badge text, e.g. "-20%", "-Rp5.000" or "Harga Spesial" */
  label: string
  price: number
}

/** Active promos by the id of the product they apply to */
export type ProductPromos = Map<string, ProductPromo>

/** One product in the order being built at the cashier */
export type CartItem = {
  product: Product
  quantity: number
  promo?: ProductPromo
}

export const getNormalPrice = (product: Pick<Product, 'sell_price'>) => Number(product.sell_price) || 0

/** What one unit costs in this order: the promo price when the product has one */
export const getUnitPrice = ({ product, promo }: Pick<CartItem, 'product' | 'promo'>) => promo?.price ?? getNormalPrice(product)

export function getProductPromos(promos: Promo[]): ProductPromos {
  const productPromos: ProductPromos = new Map()
  for (const promo of promos) {
    for (const product of promo.products) {
      const isSpecialPrice = promo.discount_type === 'special_price'
      // A special price without a value is not a free product
      if (isSpecialPrice && product.promo_discount === null) continue

      const normalPrice = getNormalPrice(product)
      const value = Number(isSpecialPrice ? product.promo_discount : promo.discount_value)
      const price = calculatePromoPrice(normalPrice, promo.discount_type, value)
      // Also skips NaN; a "special" price above the normal one is no promo
      if (!(price < normalPrice)) continue

      const discount = formatPromoDiscount(promo.discount_type, value)
      productPromos.set(product.id, { name: promo.name, label: isSpecialPrice ? discount : `-${discount}`, price })
    }
  }
  return productPromos
}

export type PaymentMethod = 'cash' | 'qris' | 'va' | 'ewallet' | 'transfer'

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Tunai',
  qris: 'QRIS',
  va: 'Virtual Account',
  ewallet: 'E-Wallet',
  transfer: 'Transfer Bank',
}

/** Banks that Midtrans can make a virtual account number for */
export const VA_BANK_LABELS = {
  bca: 'BCA',
  bni: 'BNI',
  bri: 'BRI',
  mandiri: 'Mandiri',
  permata: 'Permata',
  cimb: 'CIMB Niaga',
}
export type VaBank = keyof typeof VA_BANK_LABELS
export const VA_BANKS = Object.keys(VA_BANK_LABELS) as VaBank[]

/** Name of each method in the Metode Pembayaran menu (flex param PAYMENT_METHODS) */
const METHOD_BY_NAME: Record<string, PaymentMethod | undefined> = {
  TUNAI: 'cash',
  QRIS: 'qris',
  VA: 'va',
  'VIRTUAL ACCOUNT': 'va',
  VIRTUAL_ACCOUNT: 'va',
  'E-WALLET': 'ewallet',
  EWALLET: 'ewallet',
  'E WALLET': 'ewallet',
  E_WALLET: 'ewallet',
  'TRANSFER BANK': 'transfer',
}
export const toPaymentMethod = (name: string | undefined) => METHOD_BY_NAME[name?.trim().toUpperCase() ?? '']

/** The other methods are for orders customers pay themselves, not for the cashier */
export type KasirPaymentMethod = Extract<PaymentMethod, 'cash' | 'qris'>
export const KASIR_METHODS: KasirPaymentMethod[] = ['cash', 'qris']

/** The cashier methods switched on in the menu; a method that was never added there is off */
export const getActiveMethods = (items: Pick<PaymentMethodItem, 'active' | 'key_payment'>[]): KasirPaymentMethod[] =>
  items.flatMap(({ active, key_payment }) => {
    const method = toPaymentMethod(key_payment?.value_param)
    return active && (method === 'cash' || method === 'qris') ? [method] : []
  })

/** QRIS is on, but through Midtrans Sandbox */
export const isQrisTest = (items: Pick<PaymentMethodItem, 'active' | 'key_payment' | 'payment_gateway'>[]) =>
  items.some(
    ({ active, key_payment, payment_gateway }) =>
      active && toPaymentMethod(key_payment?.value_param) === 'qris' && payment_gateway?.environment === 'sandbox',
  )

/** `taxRate` is the branch's own percentage; the API uses the same rounding (transactions/pricing.ts) */
export function getOrderTotals(itemsTotal: number, taxRate: number) {
  const subtotal = Math.round(itemsTotal)
  const tax = Math.round((subtotal * taxRate) / 100)
  return { subtotal, tax, total: subtotal + tax }
}

export const formatTaxLabel = (taxRate: number) => `Pajak ${taxRate.toLocaleString('id-ID')}%`

/** Banknotes a customer is likely to hand over: the total rounded up to 10, 50 and 100 thousand */
export const getCashSuggestions = (total: number) =>
  [...new Set([10_000, 50_000, 100_000].map((note) => Math.ceil(total / note) * note))].filter((amount) => amount > total)
