import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getProductDetail, PRODUCTS_QUERY_KEY, updateProductStock } from '../../api/product'
import { getApiErrorMessage } from '../../lib/apiError'
import type { KasirReceipt, PaymentMethod } from '../../pages/kasir/types'
import type { KasirCartState } from './useKasirCart'

/** e.g. TRX-20261223-4821 */
function createTransactionNo(date: Date) {
  const day = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
  return `TRX-${day}-${String(Math.floor(Math.random() * 10_000)).padStart(4, '0')}`
}

/**
 * Paying for the cart: Tunai finishes right away, QRIS first shows the QR to scan, Kartu first asks for the card details.
 *
 * On payment the sold quantities are taken off each product's stock through the product API
 * (PUT /products/:id with only `stock`), after checking the current stock on the server.
 * The sale itself is not stored on the server yet — the backend has no transaction API —
 * so `onPaid` receives the receipt for the in-app history.
 */
export function useKasirCheckout(cart: KasirCartState, onPaid: (receipt: KasirReceipt) => void) {
  const queryClient = useQueryClient()
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  /** The QRIS / card step that is open, if any */
  const [openStep, setOpenStep] = useState<Exclude<PaymentMethod, 'cash'> | null>(null)
  const [receipt, setReceipt] = useState<KasirReceipt | null>(null)
  const [isPaying, setIsPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)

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

  const completePayment = async () => {
    if (isPaying || cart.items.length === 0) return
    setIsPaying(true)
    setError(null)

    try {
      const { latest, problems } = await checkStock()
      if (problems.length > 0) {
        setError(`Pembayaran dibatalkan: ${problems.join(', ')}.`)
        setOpenStep(null)
        return
      }

      // Sequential, so a failure stops before the remaining products are touched
      for (const [i, { data: product }] of latest.entries()) {
        await updateProductStock(product.id, product.stock - cart.items[i].quantity)
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Pembayaran gagal diproses. Periksa koneksi lalu coba lagi.'))
      setOpenStep(null)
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
      method: paymentMethod,
      items: cart.items,
      subtotal: cart.subtotal,
      tax: cart.tax,
      total: cart.total,
      paidAt,
    }
    setOpenStep(null)
    setReceipt(paid)
    cart.clear()
    onPaid(paid)
  }

  const pay = () => {
    if (cart.items.length === 0 || isPaying) return
    setError(null)
    if (paymentMethod === 'cash') void completePayment()
    else setOpenStep(paymentMethod)
  }

  return {
    paymentMethod,
    setPaymentMethod,
    pay,
    openStep,
    /** Back from the QRIS / card step to the order */
    closeStep: () => setOpenStep(null),
    /** The QRIS / card payment went through */
    confirmStep: () => void completePayment(),
    receipt,
    closeReceipt: () => setReceipt(null),
    /** True while the stock is being checked and updated */
    isPaying,
    /** Why the last payment did not go through */
    error,
  }
}
