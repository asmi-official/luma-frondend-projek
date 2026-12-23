import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useEffect, useRef, useState } from 'react'
import { INGREDIENTS_QUERY_KEY } from '../../api/ingredient'
import { INVENTORY_QUERY_KEY } from '../../api/inventory'
import { getProductDetail, PRODUCTS_QUERY_KEY } from '../../api/product'
import { createSale, SALES_QUERY_KEY, type CreateSalePayload } from '../../api/sale'
import type { KasirReceipt, PaymentMethod } from '../../pages/kasir/types'
import type { KasirCartState } from './useKasirCart'

/** Every reason the sale was refused (the API lists each short product or ingredient) */
function getSaleErrorMessage(error: unknown) {
  const data = isAxiosError(error)
    ? (error.response?.data as { message?: string; errors?: { message: string }[] } | undefined)
    : undefined
  const reasons = data?.errors?.map((item) => item.message).join('. ') || data?.message
  return reasons ? `Pembayaran dibatalkan: ${reasons}.` : 'Pembayaran gagal diproses. Periksa koneksi lalu coba lagi.'
}

/**
 * Paying for the cart: Tunai finishes right away, QRIS first shows the QR to scan, Kartu first asks for the card details.
 *
 * The API records the sale and takes the stock in one step: ingredients for products that use them,
 * the product's own stock otherwise. When anything is short, nothing changes.
 */
export function useKasirCheckout(cart: KasirCartState) {
  const queryClient = useQueryClient()
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  /** The QRIS / card step that is open, if any */
  const [openStep, setOpenStep] = useState<Exclude<PaymentMethod, 'cash'> | null>(null)
  const [receipt, setReceipt] = useState<KasirReceipt | null>(null)
  const [isPaying, setIsPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // The same order keeps its reference, so paying again after a lost connection cannot record it twice.
  // A changed order is a different payment, and an emptied cart means the next customer
  const attemptRef = useRef<{ order: string; reference: string } | null>(null)
  const isCartEmpty = cart.items.length === 0
  useEffect(() => {
    if (isCartEmpty) attemptRef.current = null
  }, [isCartEmpty])

  const completePayment = async () => {
    if (isPaying || cart.items.length === 0) return
    setIsPaying(true)
    setError(null)

    const order: Omit<CreateSalePayload, 'client_reference'> = {
      payment_method: paymentMethod,
      total: cart.total,
      items: cart.items.map((item) => ({ product_id: item.product.id, quantity: item.quantity })),
    }
    const orderKey = JSON.stringify(order)
    if (attemptRef.current?.order !== orderKey) attemptRef.current = { order: orderKey, reference: crypto.randomUUID() }

    try {
      const { data: sale } = await createSale({ ...order, client_reference: attemptRef.current.reference })
      setReceipt({
        transactionNo: sale.sale_number,
        method: paymentMethod,
        items: cart.items,
        subtotal: cart.subtotal,
        tax: cart.tax,
        total: cart.total,
        paidAt: new Date(sale.created_at),
      })
      cart.clear()
    } catch (err) {
      setError(getSaleErrorMessage(err))
      // The price or stock is not what the cart shows any more
      if (isAxiosError(err) && err.response?.status === 409) {
        const latest = await Promise.all(cart.items.map((item) => getProductDetail(item.product.id))).catch(() => [])
        cart.refreshProducts(latest.map(({ data }) => data))
      }
    } finally {
      setOpenStep(null)
      setIsPaying(false)
      for (const queryKey of [PRODUCTS_QUERY_KEY, INGREDIENTS_QUERY_KEY, INVENTORY_QUERY_KEY, SALES_QUERY_KEY]) {
        queryClient.invalidateQueries({ queryKey })
      }
    }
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
    /** True while the sale is being recorded */
    isPaying,
    /** Why the last payment did not go through */
    error,
  }
}
