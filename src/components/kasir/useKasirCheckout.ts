import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useState } from 'react'
import { CABANG_QUERY_KEY } from '../../api/cabang'
import { CASHIER_SHIFTS_QUERY_KEY } from '../../api/cashierShift'
import { PAYMENT_METHODS_QUERY_KEY } from '../../api/paymentMethod'
import { PRODUCTS_QUERY_KEY } from '../../api/product'
import { PROMOS_QUERY_KEY } from '../../api/promo'
import { createTransaction, TRANSACTIONS_QUERY_KEY, type QrisCode } from '../../api/transaction'
import { getApiErrorMessage } from '../../lib/apiError'
import type { KasirPaymentMethod } from '../../pages/kasir/types'
import type { Transaction } from '../../pages/riwayat-transaksi/types'
import type { KasirCartState } from './useKasirCart'
import { useKasirPaymentMethods } from './useKasirPaymentMethods'

/**
 * Paying for the cart: Tunai finishes right away, QRIS shows a QR from Midtrans and finishes when Midtrans has the money.
 * The backend checks the prices, the stock and the payment method, saves the sale and takes the products off the stock.
 */
export function useKasirCheckout(cart: KasirCartState, branchId: string, shiftId: string | undefined) {
  const queryClient = useQueryClient()
  const paymentMethods = useKasirPaymentMethods()
  const [pickedMethod, setPickedMethod] = useState<KasirPaymentMethod>('cash')
  const [cashReceived, setCashReceived] = useState<number | null>(null)
  /** The sale waiting for its QR to be paid */
  const [pendingQris, setPendingQris] = useState<{ transaction: Transaction; qris: QrisCode } | null>(null)
  const [receipt, setReceipt] = useState<Transaction | null>(null)
  const [isPaying, setIsPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const activeMethods = paymentMethods.activeMethods ?? []
  /** The picked method, or the one that is on when the picked one is off */
  const paymentMethod = activeMethods.includes(pickedMethod) ? pickedMethod : (activeMethods[0] ?? null)

  const canPay = !isPaying && paymentMethod !== null && !(paymentMethod === 'cash' && cashReceived !== null && cashReceived < cart.total)

  // The next customer starts without the previous one's money
  if (cart.items.length === 0 && cashReceived !== null) setCashReceived(null)

  const refresh = (...queryKeys: string[][]) => queryKeys.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }))

  const finishSale = (transaction: Transaction) => {
    refresh(PRODUCTS_QUERY_KEY, TRANSACTIONS_QUERY_KEY)
    setPendingQris(null)
    setReceipt(transaction)
    cart.clear()
  }

  const pay = async () => {
    if (cart.items.length === 0 || !canPay || !paymentMethod || !shiftId) return
    setIsPaying(true)
    setError(null)
    try {
      const { transaction, qris } = await createTransaction({
        company_id: branchId,
        method: paymentMethod,
        total: cart.total,
        cash_received: paymentMethod === 'cash' ? cashReceived : null,
        shift_id: shiftId,
        items: cart.items.map(({ product, quantity }) => ({ product_id: product.id, quantity })),
      })
      if (qris) setPendingQris({ transaction, qris })
      else finishSale(transaction)
    } catch (err) {
      // Without an answer the sale may still have been saved
      const isUnanswered = isAxiosError(err) && !err.response
      setError(
        isUnanswered
          ? 'Koneksi terputus. Cek Riwayat Transaksi dulu sebelum mencoba lagi, supaya tidak tercatat dua kali.'
          : getApiErrorMessage(err, 'Pembayaran gagal diproses. Silakan coba lagi.'),
      )
      // Any of these may have changed on another device: prices, stock, promos, methods, the tax or the open shift
      refresh(
        PRODUCTS_QUERY_KEY,
        PROMOS_QUERY_KEY,
        PAYMENT_METHODS_QUERY_KEY,
        TRANSACTIONS_QUERY_KEY,
        CABANG_QUERY_KEY,
        CASHIER_SHIFTS_QUERY_KEY,
      )
    } finally {
      setIsPaying(false)
    }
  }

  return {
    paymentMethod,
    setPaymentMethod: setPickedMethod,
    paymentMethods,
    /** What the customer handed over in Tunai; null = exact money */
    cashReceived,
    setCashReceived,
    /** False without a payment method, when the cash is short, or while a sale is being saved */
    canPay,
    pay: () => void pay(),
    pendingQris,
    /** Back from the QR to the order */
    closeQris: () => {
      setPendingQris(null)
      refresh(TRANSACTIONS_QUERY_KEY)
    },
    finishSale,
    receipt,
    closeReceipt: () => setReceipt(null),
    /** True while the sale is being saved */
    isPaying,
    /** Why the last payment did not go through */
    error,
  }
}

export type KasirCheckoutState = ReturnType<typeof useKasirCheckout>
