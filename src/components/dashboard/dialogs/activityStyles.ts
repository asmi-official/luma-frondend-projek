import { Box, ShoppingCart, Wallet, type LucideIcon } from 'lucide-react'
import type { BranchActivity } from '../../../api/cabang'

/** Icon + colours of each kind of activity, shared by the dashboard card and the full list */
export const ACTIVITY_STYLES: Record<BranchActivity['type'], { icon: LucideIcon; className: string; label: string }> = {
  sale: { icon: ShoppingCart, className: 'bg-[#e9f6f1] text-[#19875a]', label: 'Transaksi' },
  expense: { icon: Wallet, className: 'bg-[#faeaec] text-[#a72131]', label: 'Pengeluaran' },
  stock_in: { icon: Box, className: 'bg-[#edeffb] text-[#3e49ab]', label: 'Stok Masuk' },
}
