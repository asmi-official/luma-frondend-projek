export type Endpoint = { method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; path: string; description: string }

export type EndpointGroup = {
  /** The same name as in the access list of the key */
  title: string
  note?: string
  endpoints: Endpoint[]
}

/** Every address an x-api-key can open. Keep in step with `api-keys/modules.ts` in the backend. */
export const ENDPOINT_GROUPS: EndpointGroup[] = [
  {
    title: 'Produk',
    note: 'Untuk mengirim foto, pakai form-data dengan file di isian photo.',
    endpoints: [
      { method: 'GET', path: '/products', description: 'Daftar produk beserta harga, stok, dan promonya' },
      { method: 'GET', path: '/products/:id', description: 'Detail produk' },
      { method: 'GET', path: '/products/:id/sales-analytics', description: 'Angka penjualan satu produk' },
      { method: 'POST', path: '/products', description: 'Tambah produk: name, category, category_id, unit, cost_price, sell_price, stock. auto_cost true menghitung modal dari harga bahan, extra_cost untuk biaya lain per produk. Untuk pesanan partai: bulk_price, min_order (dalam satuan kecil), lead_time_days. Kalau juga dijual per karton: pack_unit, pack_size (isinya), pack_price; bulk_price kosong berarti karton saja' },
      { method: 'POST', path: '/products/copy', description: 'Salin produk ke cabang lain: from_company_id, company_ids, product_ids (kosongkan untuk semua), update_existing, update_price' },
      { method: 'PUT', path: '/products/:id', description: 'Ubah produk; kirim isian yang berubah saja' },
      { method: 'DELETE', path: '/products/:id', description: 'Hapus produk' },
    ],
  },
  {
    title: 'Kategori & Satuan',
    note: 'Yang bisa diubah hanya kategori produk (CATEGORY_OWNER).',
    endpoints: [
      { method: 'GET', path: '/flex-params/type/CATEGORY_OWNER', description: 'Kategori produk' },
      { method: 'GET', path: '/flex-params/type/UNIT', description: 'Satuan bahan, untuk unit_id di Inventory' },
      { method: 'POST', path: '/flex-params', description: 'Tambah kategori: type_param "CATEGORY_OWNER" dan value_param' },
      { method: 'POST', path: '/flex-params/categories/copy', description: 'Salin kategori ke cabang lain: from_company_id, company_ids, category_ids (kosongkan untuk semua), update_existing' },
      { method: 'PUT', path: '/flex-params/:id', description: 'Ubah kategori' },
      { method: 'DELETE', path: '/flex-params/:id', description: 'Hapus kategori' },
    ],
  },
  {
    title: 'Promo',
    endpoints: [
      { method: 'GET', path: '/promos', description: 'Daftar promo' },
      { method: 'GET', path: '/promos/active', description: 'Promo yang sedang berlaku' },
      { method: 'GET', path: '/promos/:id', description: 'Detail promo dan produknya' },
      { method: 'POST', path: '/promos', description: 'Tambah promo: name, discount_type, discount_value, start_date, end_date, products' },
      { method: 'PUT', path: '/promos/:id', description: 'Ubah promo; products wajib dikirim lengkap' },
      { method: 'PATCH', path: '/promos/:id/toggle-active', description: 'Aktifkan atau nonaktifkan promo' },
      { method: 'DELETE', path: '/promos/:id', description: 'Hapus promo' },
    ],
  },
  {
    title: 'Transaksi',
    endpoints: [
      { method: 'GET', path: '/transactions', description: 'Riwayat transaksi; bisa memakai start_date dan end_date (maksimal 90 hari)' },
      { method: 'GET', path: '/transactions/:id', description: 'Detail transaksi dan produknya' },
      { method: 'POST', path: '/transactions', description: 'Buat pesanan (lihat contoh di atas)' },
      { method: 'POST', path: '/transactions/:id/check-payment', description: 'Cek status pembayaran QRIS, VA, atau e-wallet' },
      { method: 'POST', path: '/transactions/:id/cancel-payment', description: 'Batalkan pembayaran yang belum lunas' },
      { method: 'POST', path: '/transactions/:id/refund', description: 'Batalkan transaksi lunas dengan reason; stok kembali, uangnya dikembalikan sendiri ke pelanggan' },
    ],
  },
  {
    title: 'Metode Pembayaran',
    note: 'Hanya bisa dibaca.',
    endpoints: [
      { method: 'GET', path: '/payment-methods', description: 'Metode pembayaran usaha dan statusnya' },
      { method: 'GET', path: '/payment-methods/:id', description: 'Detail metode pembayaran' },
    ],
  },
  {
    title: 'Inventory',
    endpoints: [
      { method: 'GET', path: '/inventories/batches', description: 'Daftar stok bahan yang masuk' },
      { method: 'GET', path: '/inventories/batches/:id', description: 'Detail stok masuk' },
      { method: 'POST', path: '/inventories/batches', description: 'Tambah stok masuk: company_id, name, unit_id, stock, total_cost (total di nota), items' },
      { method: 'PUT', path: '/inventories/batches/:id', description: 'Ubah stok masuk' },
      { method: 'DELETE', path: '/inventories/batches/:id', description: 'Hapus stok masuk' },
    ],
  },
  {
    title: 'Pengeluaran',
    endpoints: [
      { method: 'GET', path: '/purchases', description: 'Daftar pengeluaran' },
      { method: 'GET', path: '/purchases/:id', description: 'Detail pengeluaran dan barangnya' },
      { method: 'POST', path: '/purchases', description: 'Catat pengeluaran: company_id, purchase_date, items' },
      { method: 'PUT', path: '/purchases/:id', description: 'Ubah pengeluaran' },
      { method: 'DELETE', path: '/purchases/:id', description: 'Hapus pengeluaran' },
    ],
  },
  {
    title: 'Cabang & Dashboard',
    note: 'Hanya bisa dibaca.',
    endpoints: [
      { method: 'GET', path: '/cabangs', description: 'Daftar cabang; id-nya dipakai sebagai company_id di data lain' },
      { method: 'GET', path: '/cabangs/:id', description: 'Detail cabang' },
      { method: 'GET', path: '/cabangs/:id/summary', description: 'Ringkasan angka satu cabang' },
      { method: 'GET', path: '/cabangs/today-totals', description: 'Angka hari ini untuk tiap cabang' },
      { method: 'GET', path: '/dashboard', description: 'Angka penjualan di Dashboard' },
      { method: 'GET', path: '/dashboard/products', description: 'Peringkat produk terlaris' },
      { method: 'GET', path: '/dashboard/supply', description: 'Piutang, hutang, PO, dan pekerjaan Supply Chain per hari ini' },
    ],
  },
  {
    title: 'Karyawan',
    note: 'Hanya bisa dibaca.',
    endpoints: [
      { method: 'GET', path: '/karyawan', description: 'Daftar karyawan' },
      { method: 'GET', path: '/karyawan/:id', description: 'Detail karyawan' },
    ],
  },
  {
    title: 'Pemasaran',
    note: 'Akun sosial media hanya bisa dibaca. Membuat konten memakai kuota AI usaha.',
    endpoints: [
      { method: 'GET', path: '/marketing-briefs', description: 'Brief brand; tambah, ubah, dan hapus di alamat yang sama' },
      { method: 'GET', path: '/marketing-assets', description: 'Pustaka aset; foldernya di /marketing-asset-folders' },
      { method: 'GET', path: '/marketing-content-categories', description: 'Kategori konten' },
      { method: 'GET', path: '/marketing-contents', description: 'Konten buatan AI dan unggahan sendiri' },
      { method: 'POST', path: '/marketing-contents/generate', description: 'Minta AI membuat konten: brief_id dan account_ids; media_type image, carousel, story, atau video' },
      { method: 'POST', path: '/marketing-contents/upload', description: 'Unggah gambar jadi (form-data): images, placement feed atau story, account_ids, caption, publish_at' },
      { method: 'POST', path: '/marketing-contents/:id/approve', description: 'Setujui konten' },
      { method: 'GET', path: '/marketing-schedules', description: 'Jadwal tayang; tambah, ubah, dan hapus di alamat yang sama' },
      { method: 'GET', path: '/marketing-publications', description: 'Riwayat tayang' },
      { method: 'GET', path: '/marketing-social-accounts', description: 'Akun sosial media yang terhubung' },
    ],
  },
]
