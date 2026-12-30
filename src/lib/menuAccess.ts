/** Page of each MENU_APP_LUMA menu (value_param), used by the sidebar and by the page guard */
export const routeByLabel: Record<string, string> = {
  Dashboard: '/dashboard',
  Kasir: '/kasir',
  'Order Customer': '/order-customer',
  'Sales Order': '/sales-order',
  Produksi: '/produksi',
  'Purchase Order': '/purchase-order',
  Return: '/return',
  'Debit & Credit Note': '/debit-credit-note',
  'Hutang Piutang': '/hutang-piutang',
  'Riwayat Transaksi': '/riwayat-transaksi',
  Produk: '/product',
  Inventory: '/inventory',
  Pengeluaran: '/pengeluaran',
  'Data Master': '/data-master',
  'Luma AI': '/luma-ai',
  'AI Connect': '/luma-ai/ai-connect',
  'Chat AI': '/luma-ai/chat',
  'Luma MCP': '/luma-ai/mcp',
  'Brief & Aset': '/pemasaran/brief',
  'Pustaka Aset': '/pemasaran/pustaka-aset',
  Konten: '/pemasaran/konten',
  'Kategori Konten': '/pemasaran/kategori-konten',
  'Jadwal Tayang': '/pemasaran/jadwal',
  Audiens: '/pemasaran/audiens',
  'Akun Sosial Media': '/pemasaran/akun-sosial-media',
  Karyawan: '/karyawan',
  Cabang: '/cabang',
  Panduan: '/panduan',
  'Bantuan & Feedback': '/bantuan',
  Kategori: '/data-master/kategori',
  Supplier: '/data-master/supplier',
  'Promo & Kesepakatan': '/data-master/promo-kesepakatan',
  'Role Pengguna': '/data-master/role-pengguna',
  'Metode Pembayaran': '/data-master/metode-pembayaran',
  'Event Promo': '/data-master/event-promo',
  'Event & Promo': '/data-master/event-promo',
}

// The menu keeps its name in the database, because roles, API keys and the server's access checks match on it
const TITLES: Record<string, string> = { Inventory: 'Inventory & GR' }

/** What the user reads for a menu; everywhere else a menu is known by its `routeByLabel` name */
export const menuTitle = (label: string) => TITLES[label] ?? label

/** Under Riwayat Transaksi, so it opens with that menu */
export const SHIFT_REPORT_PATH = `${routeByLabel['Riwayat Transaksi']}/tutup-kasir`

// These are not in the role form, so every employee gets them
const OPEN_TO_ALL = ['Dashboard', 'Panduan', 'Bantuan & Feedback']

/** `menus` comes from GET /users/profile; null means every menu (Owner) */
export function canOpenMenu(menus: string[] | null, label: string) {
  return menus === null || OPEN_TO_ALL.includes(label) || menus.includes(label)
}

export function isPathInside(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`)
}

/** Whether a page may be opened. A page that belongs to no menu stays open. */
export function canOpenPath(menus: string[] | null, pathname: string) {
  const labels = Object.keys(routeByLabel).filter((label) => isPathInside(pathname, routeByLabel[label]))
  return labels.length === 0 || labels.some((label) => canOpenMenu(menus, label))
}
