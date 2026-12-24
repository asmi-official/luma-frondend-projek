import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getPaymentMethods, PAYMENT_METHODS_QUERY_KEY } from '../../api/paymentMethod'
import { getProductDetail, PRODUCTS_QUERY_KEY, updateProductStock } from '../../api/product'
import { getApiErrorMessage } from '../../lib/apiError'
import { getActiveMethods, PAYMENT_METHOD_LABELS, type KasirReceipt, type PaymentMethod } from '../../pages/kasir/types'
import type { KasirCartState } from './useKasirCart'
import { KASIR_PAYMENT_METHODS_QUERY, useKasirPaymentMethods } from './useKasirPaymentMethods'

/** e.g. TRX-20261223-4821 */
function createTransactionNo(date: Date) {
  const day = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
  return `TRX-${day}-${String(Math.floor(Math.random() * 10_000)).padStart(4, '0')}`
}

/**
 * Paying for the cart: Tunai finishes right away, QRIS first shows the QR to scan.
 * Only methods that are on in the Metode Pembayaran menu can be used.
 *
 * On payment the sold quantities are taken off each product's stock through the product API
 * (PUT /products/:id with only `stock`), after checking the current stock on the server.
 * The sale itself is not stored on the server yet — the backend has no transaction API —
 * so `onPaid` receives the receipt for the in-app history.
 */
export function useKasirCheckout(cart: KasirCartState, onPaid: (receipt: KasirReceipt) => void) {
  const queryClient = useQueryClient()
  const paymentMethods = useKasirPaymentMethods()
  const [pickedMethod, setPickedMethod] = useState<PaymentMethod>('cash')
  const [isQrisOpen, setIsQrisOpen] = useState(false)
  const [receipt, setReceipt] = useState<KasirReceipt | null>(null)
  const [isPaying, setIsPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const activeMethods = paymentMethods.activeMethods ?? []
  /** The picked method, or the one that is on when the picked one is off */
  const paymentMethod = activeMethods.includes(pickedMethod) ? pickedMethod : (activeMethods[0] ?? null)

  /** Re-read like the stock: the owner may have switched the method off on another device */
  const isMethodActive = async (method: PaymentMethod) => {
    const latest = await queryClient.fetchQuery({
      queryKey: [...PAYMENT_METHODS_QUERY_KEY, KASIR_PAYMENT_METHODS_QUERY],
      queryFn: () => getPaymentMethods(KASIR_PAYMENT_METHODS_QUERY),
    })
    return getActiveMethods(latest.data).includes(method)
  }

  /** Re-reads every product, so the check uses the stock as it is now, not as it was when the catalog loaded */
  const checkStock = async () => {
    const latest = await Promise.all(cart.items.map((item) => getProductDetail(item.product.id)))
    const problems = latest.flatMap(({ data: product }, i) => {
      const quantity = cart.items[i].quantity
      if (!product.active) return [`${product.name} sedang tidak aktif`]
      if (product.stock < quantity) return [`Stok ${product.name} tersisa ${product.stock}`]
      return []
    })
    return { latest, problems }
  }

  const completePayment = async (method: PaymentMethod) => {
    if (isPaying || cart.items.length === 0) return
    setIsPaying(true)
    setError(null)

    try {
      const [isActive, { latest, problems }] = await Promise.all([isMethodActive(method), checkStock()])
      if (!isActive) problems.unshift(`${PAYMENT_METHOD_LABELS[method]} sedang nonaktif`)
      if (problems.length > 0) {
        setError(`Pembayaran dibatalkan: ${problems.join(', ')}.`)
        setIsQrisOpen(false)
        return
      }

      // Sequential, so a failure stops before the remaining products are touched
      for (const [i, { data: product }] of latest.entries()) {
        await updateProductStock(product.id, product.stock - cart.items[i].quantity)
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Pembayaran gagal diproses. Periksa koneksi lalu coba lagi.'))
      setIsQrisOpen(false)
      // Some stock may already have changed, so the catalog is reloaded either way
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY })
      return
    } finally {
      setIsPaying(false)
    }

    queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY })

    const paidAt = new Date()
    const paid: KasirReceipt = {
      transactionNo: createTransactionNo(paidAt),
      method,
      items: cart.items,
      subtotal: cart.subtotal,
      tax: cart.tax,
      total: cart.total,
      paidAt,
    }
    setIsQrisOpen(false)
    setReceipt(paid)
    cart.clear()
    onPaid(paid)
  }

  const pay = () => {
    if (cart.items.length === 0 || isPaying || !paymentMethod) return
    setError(null)
    if (paymentMethod === 'cash') void completePayment('cash')
    else setIsQrisOpen(true)
  }

  return {
    paymentMethod,
    setPaymentMethod: setPickedMethod,
    paymentMethods,
    pay,
    isQrisOpen,
    /** Back from the QR to the order */
    closeQris: () => setIsQrisOpen(false),
    /** The QRIS payment went through */
    confirmQris: () => void completePayment('qris'),
    receipt,
    closeReceipt: () => setReceipt(null),
    /** True while the stock is being checked and updated */
    isPaying,
    /** Why the last payment did not go through */
    error,
  }
}
