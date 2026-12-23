/**
 * TEMPORARY data for the dashboard's popups and side panels, copied from the Figma design.
 * Replace with API data together with `dummy.ts`.
 */
import type {
  Activity,
  FullAnalysis,
  LowStockItem,
  NegativeReview,
  Opportunity,
  ProductSales,
  SalesDropDay,
} from './types'

const AI_NOTE_STEPS_BUNDLING = [
  "Buat paket 'Americano + Croissant' di menu digital",
  'Tetapkan harga bundle Rp55.000 (hemat Rp8.000)',
  'Tambahkan sebagai featured item di kasir',
  'Pantau konversi selama 7 hari pertama',
]

export const DUMMY_OPPORTUNITIES: Opportunity[] = [
  {
    id: 'bundling',
    icon: 'link',
    title: 'Potensi Bundling',
    description: '38% transaksi Americano juga memiliki Croissant. Tawarkan sebagai paket untuk naikkan nilai transaksi.',
    linkLabel: 'Lihat Rekomendasi',
    detail: {
      impact: 'Estimasi +Rp1,2 Jt/hari',
      effort: 'Mudah <1 hari',
      sections: [
        {
          title: 'Temuan Data',
          body: 'Dari 142 transaksi hari ini, 54 transaksi (38%) mencakup baik Americano maupun Croissant. Namun keduanya dibeli secara terpisah sehingga tidak ada diskon bundle yang mendorong konversi.',
        },
        {
          title: 'Mengapa Ini Penting',
          body: 'Pelanggan yang membeli bundle cenderung memiliki nilai transaksi 22–35% lebih tinggi. Menetapkan harga paket yang menarik (misal Rp55.000 vs harga normal Rp63.000) menciptakan nilai yang dirasakan sambil meningkatkan margin volume.',
        },
        {
          title: 'Potensi Revenue',
          body: 'Jika 50% pembeli Americano tertarik bundle, Anda berpotensi menambah 27 transaksi bundle per hari senilai sekitar Rp1,2 juta tambahan. Dalam sebulan: +Rp36 juta.',
        },
      ],
      steps: AI_NOTE_STEPS_BUNDLING,
    },
  },
  {
    id: 'growing-product',
    icon: 'package-2',
    title: 'Produk Berkembang',
    description: 'Matcha Latte mengalami peningkatan penjualan +31% dalam 30 hari terakhir. Pertimbangkan tambah stok bahan baku.',
    linkLabel: 'Lihat Produk',
    detail: {
      impact: 'Potensi +Rp800rb/hari',
      effort: 'Sedang 2–3 hari',
      sections: [
        {
          title: 'Analisis Tren',
          body: 'Matcha Latte naik dari rata-rata 28 cup/hari menjadi 37 cup/hari dalam 30 hari terakhir (+31%). Tren ini konsisten setiap akhir pekan dengan lonjakan hingga 52 cup/hari.',
        },
        {
          title: 'Risiko Saat Ini',
          body: 'Stok matcha powder saat ini cukup untuk 3–4 hari ke depan. Jika tren berlanjut tanpa restok, Anda berisiko kehabisan di akhir pekan — momen penjualan tertinggi.',
        },
        {
          title: 'Peluang Ekspansi',
          body: 'Pertimbangkan varian baru: Matcha Latte dengan Brown Sugar, Matcha Affogato, atau Matcha Taro. Diversifikasi varian mendorong trial dari pelanggan lama dan menarik segmen baru.',
        },
      ],
      steps: [
        'Pesan matcha powder tambahan untuk 2 minggu',
        'Tambahkan Matcha Latte ke spotlight menu',
        'Uji coba 1 varian baru (Brown Sugar Matcha)',
        'Review performa setelah 14 hari',
      ],
      actionTo: '/product',
    },
  },
  {
    id: 'quiet-hours',
    icon: 'clock-3',
    title: 'Optimalkan Jam Sepi',
    description: 'Jam 14.00–17.00 rata-rata 62% lebih sepi dari jam puncak. Promo Happy Hour bisa naikkan revenue 15–20%.',
    linkLabel: 'Buat Promo',
    detail: {
      impact: 'Estimasi +Rp600rb/hari',
      effort: 'Mudah < 30 menit',
      sections: [
        {
          title: 'Pola Trafik',
          body: 'Data jam puncak menunjukkan 14.00–17.00 hanya menghasilkan rata-rata 38 transaksi dibandingkan 74 transaksi di pukul 12.00. Slot ini kosong secara konsisten setiap hari kerja.',
        },
        {
          title: 'Strategi Happy Hour',
          body: 'Diskon 15–20% pada semua minuman di jam sepi terbukti meningkatkan trafik 25–40% berdasarkan pola bisnis kafe serupa. Margin tetap positif karena biaya tetap (sewa, gaji) sudah tercover di jam puncak.',
        },
        {
          title: 'Dampak yang Diharapkan',
          body: 'Dengan target tambahan 25 transaksi di slot 14.00–17.00, estimasi tambahan revenue Rp600.000 per hari atau Rp18 juta per bulan — dengan modal hanya diskon strategis.',
        },
      ],
      steps: [
        'Aktifkan promo Happy Hour 14.00–17.00 di POS',
        'Pasang notifikasi ke pelanggan via WhatsApp/Instagram',
        'Pantau jumlah transaksi di slot tersebut',
        'Evaluasi setelah 2 minggu dan sesuaikan diskon',
      ],
      actionTo: '/data-master/event-promo/create',
    },
  },
]

export const DUMMY_PRODUCT_SALES: ProductSales[] = [
  { name: 'Americano', category: 'Minuman', soldCount: 328, price: 25_000, revenue: 8_200_000, changePercent: 18 },
  { name: 'Cappuccino', category: 'Minuman', soldCount: 284, price: 28_000, revenue: 7_452_000, changePercent: 12 },
  { name: 'Matcha Latte', category: 'Minuman', soldCount: 211, price: 32_000, revenue: 5_120_000, changePercent: 7 },
  { name: 'Croissant', category: 'Makanan', soldCount: 186, price: 22_000, revenue: 4_092_000, changePercent: -3 },
  { name: 'Caramel Macchiato', category: 'Minuman', soldCount: 154, price: 35_000, revenue: 3_850_000, changePercent: 5 },
  { name: 'Sandwich Keju', category: 'Makanan', soldCount: 132, price: 28_000, revenue: 2_772_000, changePercent: -2 },
  { name: 'Es Teh Lemon', category: 'Minuman', soldCount: 118, price: 18_000, revenue: 1_944_000, changePercent: 9 },
  { name: 'Banana Bread', category: 'Makanan', soldCount: 97, price: 20_000, revenue: 1_552_000, changePercent: 4 },
  { name: 'Cold Brew', category: 'Minuman', soldCount: 84, price: 30_000, revenue: 1_512_000, changePercent: 11 },
  { name: 'Pisang Goreng', category: 'Makanan', soldCount: 72, price: 15_000, revenue: 864_000, changePercent: -6 },
  { name: 'Mocha', category: 'Minuman', soldCount: 64, price: 36_000, revenue: 2_304_000, changePercent: 3 },
  { name: 'Avocado Toast', category: 'Makanan', soldCount: 51, price: 32_000, revenue: 1_632_000, changePercent: 8 },
  { name: 'Strawberry Soda', category: 'Minuman', soldCount: 47, price: 30_000, revenue: 1_410_000, changePercent: -4 },
  { name: 'Cookies & Cream', category: 'Makanan', soldCount: 39, price: 18_000, revenue: 702_000, changePercent: 2 },
  { name: 'Flat White', category: 'Minuman', soldCount: 33, price: 33_000, revenue: 1_089_000, changePercent: -1 },
]

/** Hourly sales of one product for its detail popup, shaped like the design's curve */
export function getProductHourlySales(product: ProductSales) {
  const shape = [0.55, 0.78, 0.62, 0.86, 1, 0.92, 0.6, 0.44, 0.38]
  const peak = (product.revenue / shape.reduce((sum, value) => sum + value, 0)) * 1.6
  return shape.map((value, i) => ({ label: String(8 + i).padStart(2, '0'), value: Math.round(value * peak) }))
}

export const DUMMY_ACTIVITIES: Activity[] = [
  { kind: 'transaction', title: 'Transaksi #TRX-1042', description: 'Americano × 2, Croissant × 1', amount: 245_000, timeAgo: '2 menit lalu' },
  { kind: 'expense', title: 'Pengeluaran Supplier', description: 'PT Kopi Nusantara — biji kopi', amount: -1_250_000, timeAgo: '15 menit lalu' },
  { kind: 'stock', title: 'Stok Update', description: 'Susu oat +50 liter', timeAgo: '32 menit lalu' },
  { kind: 'transaction', title: 'Transaksi #TRX-1041', description: 'Matcha Latte × 3', amount: 192_000, timeAgo: '48 menit lalu' },
  { kind: 'promo', title: 'Happy Hour Aktif', description: 'Diskon 20% untuk semua minuman 14.00–17.00', timeAgo: '1 jam lalu' },
  { kind: 'transaction', title: 'Transaksi #TRX-1040', description: 'Cappuccino × 1, Banana Bread × 2', amount: 118_000, timeAgo: '1 jam lalu' },
  { kind: 'expense', title: 'Pengeluaran Listrik', description: 'Tagihan bulan Agustus 2026', amount: -850_000, timeAgo: '2 jam lalu' },
  { kind: 'stock', title: 'Stok Update', description: 'Gula pasir -10 kg (penyesuaian)', timeAgo: '2 jam lalu' },
  { kind: 'transaction', title: 'Transaksi #TRX-1039', description: 'Cold Brew × 2, Sandwich Keju × 1', amount: 148_000, timeAgo: '3 jam lalu' },
  { kind: 'promo', title: 'Weekend Bundle Launch', description: 'Paket Americano + Croissant Rp55.000 diaktifkan', timeAgo: '3 jam lalu' },
  { kind: 'transaction', title: 'Transaksi #TRX-1038', description: 'Caramel Macchiato × 2', amount: 70_000, timeAgo: '3 jam lalu' },
  { kind: 'stock', title: 'Stok Update', description: 'Croissant +40 pcs', timeAgo: '4 jam lalu' },
  { kind: 'transaction', title: 'Transaksi #TRX-1037', description: 'Es Teh Lemon × 4', amount: 72_000, timeAgo: '4 jam lalu' },
  { kind: 'expense', title: 'Pengeluaran Kemasan', description: 'Cup & sedotan 500 pcs', amount: -420_000, timeAgo: '5 jam lalu' },
  { kind: 'transaction', title: 'Transaksi #TRX-1036', description: 'Americano × 1, Pisang Goreng × 2', amount: 55_000, timeAgo: '5 jam lalu' },
  { kind: 'stock', title: 'Stok Update', description: 'Matcha powder +2 kg', timeAgo: '6 jam lalu' },
  { kind: 'transaction', title: 'Transaksi #TRX-1035', description: 'Mocha × 2, Croissant × 2', amount: 116_000, timeAgo: '6 jam lalu' },
  { kind: 'expense', title: 'Pengeluaran Gaji Harian', description: '2 barista paruh waktu', amount: -300_000, timeAgo: '7 jam lalu' },
  { kind: 'transaction', title: 'Transaksi #TRX-1034', description: 'Flat White × 1', amount: 33_000, timeAgo: '7 jam lalu' },
  { kind: 'transaction', title: 'Transaksi #TRX-1033', description: 'Cappuccino × 2', amount: 56_000, timeAgo: '8 jam lalu' },
]

export const DUMMY_ANALYSIS: FullAnalysis = {
  dateLabel: 'Minggu, 23 Agu 2026',
  kpis: [
    { label: 'Penjualan', value: 'Rp8.450.000', changePercent: 12.4 },
    { label: 'Estimasi Laba', value: 'Rp2.130.000', changePercent: 8.7 },
    { label: 'Transaksi', value: '142', changePercent: 6.2 },
    { label: 'Rata-rata Transaksi', value: 'Rp59.507', changePercent: 5.8 },
  ],
  trends: [
    { label: 'Tren Penjualan', changePercent: 12.4 },
    { label: 'Tren Transaksi', changePercent: 6.2 },
    { label: 'Tren Laba', changePercent: 8.7 },
    { label: 'Rata-rata Transaksi', changePercent: 5.8 },
  ],
  recommendations: [
    {
      icon: 'trending-up',
      title: 'Tingkatkan di Jam Puncak',
      body: 'Data menunjukkan transaksi tertinggi antara pukul 11.00–13.00. Pastikan stok bahan baku penuh sebelum jam tersebut untuk menghindari kehabisan.',
    },
    {
      icon: 'package-plus',
      title: 'Optimasi Bundling Produk',
      body: '38% pelanggan yang membeli Americano juga membeli Croissant. Tawarkan bundle diskon untuk meningkatkan nilai rata-rata transaksi.',
    },
    {
      icon: 'badge-percent',
      title: 'Aktifkan Promo Jam Sepi',
      body: 'Jam 14.00–17.00 menunjukkan penurunan trafik signifikan. Happy Hour dengan diskon 15–20% dapat mendorong tambahan 25–30 transaksi per hari.',
    },
    {
      icon: 'message-circle-warning',
      title: 'Respons Ulasan Negatif',
      body: '5 ulasan negatif di Google Maps belum direspons. Merespons dalam 24 jam meningkatkan kepercayaan pelanggan baru secara signifikan.',
    },
  ],
}

export const DUMMY_LOW_STOCK: LowStockItem[] = [
  { name: 'Susu Oat', category: 'Bahan Baku', stock: '5 liter', minimum: '20 liter', status: 'Kritis' },
  { name: 'Gula Pasir', category: 'Bahan Baku', stock: '2 kg', minimum: '5 kg', status: 'Kritis' },
  { name: 'Croissant', category: 'Makanan', stock: '8 pcs', minimum: '20 pcs', status: 'Menipis' },
]

export const DUMMY_SALES_DROP = {
  product: 'Croissant',
  changePercent: -18,
  periodLabel: '11–17 Agustus 2026',
  note: 'Menurun konsisten dari 32 ke 14 unit — pertimbangkan promo atau evaluasi harga.',
  days: [
    { day: 'Sen, 11 Agu', sold: 32, revenue: 704_000, changePercent: null },
    { day: 'Sel, 12 Agu', sold: 28, revenue: 616_000, changePercent: -12 },
    { day: 'Rab, 13 Agu', sold: 25, revenue: 550_000, changePercent: -11 },
    { day: 'Kam, 14 Agu', sold: 21, revenue: 462_000, changePercent: -16 },
    { day: 'Jum, 15 Agu', sold: 19, revenue: 418_000, changePercent: -10 },
    { day: 'Sab, 16 Agu', sold: 17, revenue: 374_000, changePercent: -11 },
    { day: 'Min, 17 Agu', sold: 14, revenue: 308_000, changePercent: -18 },
  ] satisfies SalesDropDay[],
}

export const DUMMY_NEGATIVE_REVIEWS: NegativeReview[] = [
  { name: 'Rina Wati', avatarColor: '#ea4335', rating: 2, date: '23 Agustus 2026', text: 'Croissant-nya keras dan tidak fresh, seperti dipanaskan ulang. Sangat mengecewakan untuk harga segini.' },
  { name: 'Hendra Gunawan', avatarColor: '#34a853', rating: 1, date: '23 Agustus 2026', text: 'Pesanan salah, dapat Americano padahal sudah jelas minta Cappuccino. Barista perlu lebih teliti dan focus.' },
  { name: 'Maya S.', avatarColor: '#fbbc05', rating: 2, date: '22 Agustus 2026', text: 'Sandwich Keju-nya mengecewakan. Rotinya sangat tipis dan keju hampir tidak terasa. Tidak worth it sama sekali.' },
  { name: 'Dimas P.', avatarColor: '#9334e6', rating: 1, date: '22 Agustus 2026', text: 'Matcha Latte terlalu manis sekali dan rasa matcha-nya sangat lemah. Lebih seperti minuman gula daripada matcha.' },
  { name: 'Fitri H.', avatarColor: '#4285f4', rating: 2, date: '21 Agustus 2026', text: 'Antrian sangat lama, hampir 25 menit hanya untuk Cold Brew. Mohon tambah kasir di jam ramai 12–14.' },
]
