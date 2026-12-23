import { BadgePercent, Box, ShoppingCart, Wallet, type LucideIcon } from 'lucide-react'
import type { ActivityKind } from '../../../pages/dashboard/types'

/** Icon + colours of each kind of activity, shared by the dashboard card and the full list */
export const ACTIVITY_STYLES: Record<ActivityKind, { icon: LucideIcon; className: string; label: string }> = {
  transaction: { icon: ShoppingCart, className: 'bg-[#e9f6f1] text-[#19875a]', label: 'Transaksi' },
  expense: { icon: Wallet, className: 'bg-[#faeaec] text-[#a72131]', label: 'Pengeluaran' },
  stock: { icon: Box, className: 'bg-[#edeffb] text-[#3e49ab]', label: 'Stok' },
  promo: { icon: BadgePercent, className: 'bg-[#f5f0ff] text-[#7c3aed]', label: 'Promo' },
}
