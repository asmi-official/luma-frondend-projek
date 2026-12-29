import { ArrowLeftRight, Banknote, Landmark, QrCode, Wallet, type LucideIcon } from 'lucide-react'
import type { PaymentMethod } from '../../pages/kasir/types'

/** Icon of each payment method, shared by the cashier and the transaction history */
export const PAYMENT_METHOD_ICONS: Record<PaymentMethod, LucideIcon> = { cash: Banknote, qris: QrCode, va: Landmark, ewallet: Wallet, transfer: ArrowLeftRight }
