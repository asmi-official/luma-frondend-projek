import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useState } from 'react'
import { PAYMENT_METHODS_QUERY_KEY } from '../../api/paymentMethod'
import { PRODUCTS_QUERY_KEY } from '../../api/product'
import { PROMOS_QUERY_KEY } from '../../api/promo'
import { createTransaction, TRANSACTIONS_QUERY_KEY, type QrisCode, type VaNumber } from '../../api/transaction'
import { getApiErrorMessage } from '../../lib/apiError'
import type { PaymentMethod, VaBank } from '../../pages/kasir/types'
import type { Transaction } from '../../pages/riwayat-transaksi/types'
import type { KasirCartState } from './useKasirCart'
import { useKasirPaymentMethods } from './useKasirPaymentMethods'

/**
 * Paying for the cart: Tunai finishes right away, QRIS and Virtual Account show a QR or a number
 * from Midtrans and finish when Midtrans has the money.
 * The backend checks the prices, the stock and the payment method, saves the sale and takes the products off the stock.
 */
export function useKasirCheckout(cart: KasirCartState, branchId: string) {
  const queryClient = useQueryClient()
  const paymentMethods = useKasirPaymentMethods()
  const [pickedMethod, setPickedMethod] = useState<PaymentMethod>('cash')
  const [bank, setBank] = useState<VaBank>('bca')
  /** The sale waiting for its QR or virtual account to be paid */
  const [pendingPayment, setPendingPayment] = useState<{ transaction: Transaction; qris?: QrisCode; va?: VaNumber } | null>(null)
  const [receipt, setReceipt] = useState<Transaction | null>(null)
  const [isPaying, setIsPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const activeMethods = paymentMethods.activeMethods ?? []
  /** The picked method, or the one that is on when the picked one is off */
  const paymentMethod = activeMethods.includes(pickedMethod) ? pickedMethod : (activeMethods[0] ?? null)

  const refresh = (...queryKeys: string[][]) => queryKeys.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }))

  const finishSale = (transaction: Transaction) => {
    refresh(PRODUCTS_QUERY_KEY, TRANSACTIONS_QUERY_KEY)
    setPendingPayment(null)
    setReceipt(transaction)
    cart.clear()
  }

  const pay = async () => {
    if (cart.items.length === 0 || isPaying || !paymentMethod) return
    setIsPaying(true)
    setError(null)
    try {
      const { transaction, qris, va } = await createTransaction({
        company_id: branchId,
        method: paymentMethod,
        ...(paymentMethod === 'va' && { bank }),
        total: cart.total,
        items: cart.items.map(({ product, quantity }) => ({ product_id: product.id, quantity })),
      })
      if (qris || va) setPendingPayment({ transaction, qris, va })
      else finishSale(transaction)
    } catch (err) {
      // Without an answer the sale may still have been saved
      const isUnanswered = isAxiosError(err) && !err.response
      setError(
        isUnanswered
          ? 'Koneksi terputus. Cek Riwayat Transaksi dulu sebelum mencoba lagi, supaya tidak tercatat dua kali.'
          : getApiErrorMessage(err, 'Pembayaran gagal diproses. Silakan coba lagi.'),
      )
      // The price, stock, promo or payment method may have changed on another device
      refresh(PRODUCTS_QUERY_KEY, PROMOS_QUERY_KEY, PAYMENT_METHODS_QUERY_KEY, TRANSACTIONS_QUERY_KEY)
    } finally {
      setIsPaying(false)
    }
  }

  return {
    paymentMethod,
    setPaymentMethod: setPickedMethod,
    bank,
    setBank,
    paymentMethods,
    pay: () => void pay(),
    pendingPayment,
    /** Back from the QR or the number to the order */
    closePendingPayment: () => {
      setPendingPayment(null)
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
