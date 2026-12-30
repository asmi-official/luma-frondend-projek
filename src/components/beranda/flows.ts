import { CalendarClock, ClipboardList, Factory, Package, Scale, ShoppingBag, ShoppingCart, Truck, type LucideIcon } from 'lucide-react'
import type { StatusPillTone } from '../global/StatusPill'

export type FlowStep = {
  icon: LucideIcon
  /** The menu that handles this step, named as in the sidebar */
  menu: string
  item: string
  amount: string
  status: string
  tone: StatusPillTone
}

export type BusinessKind = 'direct' | 'bulk' | 'both'

const PRODUCTION: FlowStep = { icon: Factory, menu: 'Produksi', item: 'Parfum 50 ml', amount: '1.000 botol jadi', status: 'Selesai', tone: 'green' }
const BOTTLE_ORDER: FlowStep = { icon: ShoppingBag, menu: 'Purchase Order', item: 'Botol kaca, 1.000 pcs', amount: 'Rp 4.500.000', status: 'Disetujui', tone: 'green' }
const SALES_ORDER: FlowStep = { icon: ClipboardList, menu: 'Sales Order', item: 'Parfum 50 ml, 20 karton', amount: 'Rp 24.000.000', status: 'DP 50% masuk', tone: 'purple' }
const PROMOTION: FlowStep = { icon: CalendarClock, menu: 'Pemasaran', item: 'Konten promo Instagram', amount: 'Jumat, 16.00', status: 'Terjadwal', tone: 'purple' }

/** Sample documents only. Each flow lists menus that this kind of business really sees (Jenis Usaha in Cabang) */
export const FLOWS: Record<BusinessKind, { summary: string; steps: FlowStep[] }> = {
  direct: {
    summary: 'Untuk kafe, toko, dan layanan yang melayani pembeli langsung.',
    steps: [
      { icon: ShoppingBag, menu: 'Purchase Order', item: 'Susu segar, 40 liter', amount: 'Rp 720.000', status: 'Disetujui', tone: 'green' },
      { icon: Package, menu: 'Inventory', item: 'Susu segar', amount: '+40 liter', status: 'Barang lengkap', tone: 'green' },
      { icon: ShoppingCart, menu: 'Kasir', item: 'Es kopi susu, 2 gelas', amount: 'Rp 36.000', status: 'Lunas', tone: 'green' },
      { icon: ClipboardList, menu: 'Order Customer', item: 'Pesanan dari menu QR', amount: 'Rp 54.000', status: 'Siap diantar', tone: 'amber' },
      PROMOTION,
    ],
  },
  bulk: {
    summary: 'Untuk pabrik, maklon, dan distributor yang memasok usaha lain.',
    steps: [
      BOTTLE_ORDER,
      PRODUCTION,
      SALES_ORDER,
      { icon: Truck, menu: 'Surat jalan', item: 'Parfum 50 ml', amount: '20 karton', status: 'Diterima customer', tone: 'green' },
      { icon: Scale, menu: 'Hutang Piutang', item: 'Sisa tagihan customer', amount: 'Rp 12.000.000', status: '14 hari lagi', tone: 'amber' },
    ],
  },
  both: {
    summary: 'Untuk yang memproduksi sendiri, memasok partai, dan juga menjual eceran.',
    steps: [
      BOTTLE_ORDER,
      PRODUCTION,
      SALES_ORDER,
      { icon: ShoppingCart, menu: 'Kasir', item: 'Parfum 50 ml, 2 botol', amount: 'Rp 150.000', status: 'Lunas', tone: 'green' },
      PROMOTION,
    ],
  },
}
