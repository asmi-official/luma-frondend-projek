import type { DashboardData } from '../../api/dashboard'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import { formatHour, formatPercent } from './dashboardText'

export type Opportunity = {
  id: 'bundling' | 'growing-product' | 'quiet-hours'
  icon: string
  title: string
  description: string
  linkLabel: string
  /** Contents of the side panel opened from the card */
  detail: {
    /** Green pill with the figure behind it */
    evidence: string
    sections: { title: string; body: string }[]
    steps: string[]
    /** Page the panel's main button opens */
    actionTo: string
    actionLabel: string
  }
}

const CREATE_PROMO = { actionTo: '/data-master/event-promo/create', actionLabel: 'Buat Promo' }

function bundling({ product_pair: pair }: DashboardData): Opportunity | null {
  if (!pair) return null
  const share = formatPercent(Math.round((pair.together / pair.product_transactions) * 100))
  return {
    id: 'bundling',
    icon: 'link',
    title: 'Potensi Bundling',
    description: `${share} transaksi ${pair.product} juga berisi ${pair.other_product}. Tawarkan sebagai paket untuk menaikkan nilai transaksi.`,
    linkLabel: 'Lihat Rekomendasi',
    detail: {
      ...CREATE_PROMO,
      evidence: `${formatNumber(pair.together)} transaksi berisi keduanya`,
      sections: [
        {
          title: 'Temuan Data',
          body: `Dari ${formatNumber(pair.product_transactions)} transaksi yang berisi ${pair.product}, ${formatNumber(pair.together)} (${share}) juga berisi ${pair.other_product}. Pasangan ini yang paling sering dibeli bersama.`,
        },
        {
          title: 'Mengapa Ini Penting',
          body: `Harga keduanya bila dibeli terpisah ${formatRupiahWithPrefix(pair.normal_price)}. Harga paket yang sedikit lebih murah bisa membuat pembeli salah satunya sekalian mengambil yang lain.`,
        },
      ],
      steps: [
        `Tentukan harga paket ${pair.product} + ${pair.other_product}, pastikan masih di atas modal`,
        'Buat promonya di Event & Promo',
        'Minta kasir menawarkan paketnya ke setiap pembeli',
        'Bandingkan rata-rata transaksi setelah 7 hari',
      ],
    },
  }
}

function growingProduct({ growing_product: product }: DashboardData): Opportunity | null {
  if (!product || product.growth_percent === null) return null
  const growth = formatPercent(product.growth_percent)
  return {
    id: 'growing-product',
    icon: 'package-2',
    title: 'Produk Berkembang',
    description: `Penjualan ${product.name} naik ${growth} dibanding periode sebelumnya. Pastikan stoknya cukup.`,
    linkLabel: 'Lihat Detail',
    detail: {
      actionTo: '/product',
      actionLabel: 'Buka Produk',
      evidence: `Terjual naik ${growth}`,
      sections: [
        {
          title: 'Analisis Tren',
          body: `${product.name} terjual ${formatNumber(product.sold)}, sebelumnya ${formatNumber(product.previous_sold)}. Pendapatannya ${formatRupiahWithPrefix(product.revenue)}, sebelumnya ${formatRupiahWithPrefix(product.previous_revenue)}.`,
        },
        {
          title: 'Yang Perlu Dijaga',
          body: 'Permintaan yang naik cepat bisa membuat stok habis lebih cepat dari biasanya, terutama di jam ramai.',
        },
      ],
      steps: [
        `Cek stok ${product.name} dan bahannya untuk beberapa hari ke depan`,
        'Tampilkan produk ini di urutan yang mudah dilihat pembeli',
        'Lihat lagi penjualannya minggu depan',
      ],
    },
  }
}

function quietHours({ quiet_hours: quiet }: DashboardData): Opportunity | null {
  if (!quiet) return null
  const range = `${formatHour(quiet.from)}–${formatHour(quiet.to)}`
  const below = formatPercent(quiet.below_peak_percent)
  return {
    id: 'quiet-hours',
    icon: 'clock-3',
    title: 'Optimalkan Jam Sepi',
    description: `Pukul ${range} rata-rata ${below} lebih sepi dari jam puncak. Promo di jam ini bisa menarik pembeli.`,
    linkLabel: 'Lihat Rekomendasi',
    detail: {
      ...CREATE_PROMO,
      evidence: `${below} di bawah jam puncak`,
      sections: [
        {
          title: 'Pola Transaksi',
          body: `Pukul ${range} hanya ada ${formatNumber(quiet.count)} transaksi dalam 3 jam, sedangkan pukul ${formatHour(quiet.peak_hour)} saja ada ${formatNumber(quiet.peak_count)} transaksi.`,
        },
        {
          title: 'Ide Promo',
          body: 'Potongan harga khusus di jam sepi memindahkan sebagian pembeli dari jam ramai dan menarik pembeli baru, tanpa mengurangi harga di jam puncak.',
        },
      ],
      steps: [
        `Buat promo yang hanya berlaku pukul ${range}`,
        'Umumkan promonya di media sosial atau WhatsApp',
        'Bandingkan jumlah transaksi di jam itu setelah 2 minggu',
      ],
    },
  }
}

/** Only what the period's sales actually show, so it can be empty for a new business */
export const findOpportunities = (dashboard: DashboardData): Opportunity[] =>
  [bundling(dashboard), growingProduct(dashboard), quietHours(dashboard)].filter((item) => item !== null)
