import type { GatewayEnvironment } from '../../../api/paymentGateway'

type MidtransMode = { label: string; description: string; dashboardUrl: string; confirm: string }

/** The two environments of a Midtrans account; each has its own keys */
export const MIDTRANS_MODES: Record<GatewayEnvironment, MidtransMode> = {
  sandbox: {
    label: 'Sandbox',
    description: 'Untuk tes pembayaran, tanpa uang asli',
    dashboardUrl: 'https://dashboard.sandbox.midtrans.com',
    confirm:
      'QRIS di Kasir menjadi pembayaran tes: pelanggan tidak bisa membayar sungguhan, stok tidak berkurang, dan hasilnya tidak dihitung sebagai penjualan. Tunai tetap transaksi asli.',
  },
  production: {
    label: 'Production',
    description: 'Untuk pembayaran asli dari pelanggan',
    dashboardUrl: 'https://dashboard.midtrans.com',
    confirm: 'QRIS di Kasir akan menerima uang asli dari pelanggan, memotong stok, dan dihitung sebagai penjualan.',
  },
}
export const MIDTRANS_ENVIRONMENTS: GatewayEnvironment[] = ['sandbox', 'production']
