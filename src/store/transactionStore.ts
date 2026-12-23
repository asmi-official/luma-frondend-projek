import { create } from 'zustand'
import type { Transaction } from '../pages/riwayat-transaksi/types'

type TransactionState = {
  /** Newest first */
  transactions: Transaction[]
  addTransaction: (transaction: Transaction) => void
}

/**
 * Sales paid at the cashier (Kasir adds them, Riwayat Transaksi lists them).
 * The backend has no transaction API yet, so they live only in memory: they are kept while the app
 * stays open and lost on reload. The stock change of each sale IS saved, through the product API.
 */
export const useTransactionStore = create<TransactionState>((set) => ({
  transactions: [],
  addTransaction: (transaction) => set((state) => ({ transactions: [transaction, ...state.transactions] })),
}))
