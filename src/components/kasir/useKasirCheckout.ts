import { useState } from 'react'
import type { KasirReceipt, PaymentMethod } from '../../pages/kasir/types'
import type { KasirCartState } from './useKasirCart'

/** e.g. TRX-20261223-4821 */
function createTransactionNo(date: Date) {
  const day = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
  return `TRX-${day}-${String(Math.floor(Math.random() * 10_000)).padStart(4, '0')}`
}

/**
 * Paying for the cart: Tunai / Kartu finish right away, QRIS first shows the QR to scan.
 * Nothing is saved yet (no transaction API); `onPaid` receives the receipt so the page can update its own figures.
 */
export function useKasirCheckout(cart: KasirCartState, onPaid: (receipt: KasirReceipt) => void) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [isQrisOpen, setIsQrisOpen] = useState(false)
  const [receipt, setReceipt] = useState<KasirReceipt | null>(null)

  const completePayment = () => {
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
    // TODO: POST the transaction here once the backend has a transaction API
    setIsQrisOpen(false)
    setReceipt(paid)
    cart.clear()
    onPaid(paid)
  }

  const pay = () => {
    if (cart.items.length === 0) return
    if (paymentMethod === 'qris') setIsQrisOpen(true)
    else completePayment()
  }

  return {
    paymentMethod,
    setPaymentMethod,
    pay,
    isQrisOpen,
    closeQris: () => setIsQrisOpen(false),
    confirmQris: completePayment,
    receipt,
    closeReceipt: () => setReceipt(null),
  }
}
