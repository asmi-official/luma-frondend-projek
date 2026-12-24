import type { DashboardData, OpportunityAdvice, OpportunityId } from '../../api/dashboard'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import { formatHour, formatPercent } from './dashboardText'

/** What the period's sales show, with advice to use until the AI has written its own */
type Finding = {
  id: OpportunityId
  /** What it is about, in the same form as the AI's advice */
  subject: string
  icon: string
  title: string
  /** The finding in one sentence, always from the current figures */
  fact: string
  linkLabel: string
  /** Green pill with the figure behind it */
  evidence: string
  findingTitle: string
  findingBody: string
  reasonTitle: string
  /** Page the panel's main button opens */
  actionTo: string
  actionLabel: string
  suggestion: string
  reason: string
  steps: string[]
}

export type Opportunity = Finding & { isAiWritten: boolean }

const CREATE_PROMO = { actionTo: '/data-master/event-promo/create', actionLabel: 'Buat Promo' }

function bundling({ product_pair: pair }: DashboardData): Finding | null {
  if (!pair) return null
  const share = formatPercent(Math.round((pair.together / pair.product_transactions) * 100))
  return {
    ...CREATE_PROMO,
    id: 'bundling',
    subject: [pair.product, pair.other_product].sort().join('|'),
    icon: 'link',
    title: 'Potensi Bundling',
    fact: `${share} transaksi ${pair.product} juga berisi ${pair.other_product}.`,
    linkLabel: 'Lihat Rekomendasi',
    evidence: `${formatNumber(pair.together)} transaksi berisi keduanya`,
    findingTitle: 'Temuan Data',
    findingBody: `Dari ${formatNumber(pair.product_transactions)} transaksi yang berisi ${pair.product}, ${formatNumber(pair.together)} (${share}) juga berisi ${pair.other_product}. Harga keduanya bila dibeli terpisah ${formatRupiahWithPrefix(pair.normal_price)}.`,
    reasonTitle: 'Mengapa Ini Penting',
    suggestion: 'Tawarkan sebagai paket untuk menaikkan nilai transaksi.',
    reason: 'Harga paket yang sedikit lebih murah bisa membuat pembeli salah satunya sekalian mengambil yang lain.',
    steps: [
      `Tentukan harga paket ${pair.product} + ${pair.other_product}, pastikan masih di atas modal`,
      'Buat promonya di Event & Promo',
      'Minta kasir menawarkan paketnya ke setiap pembeli',
      'Bandingkan rata-rata transaksi setelah 7 hari',
    ],
  }
}

function growingProduct({ growing_product: product }: DashboardData): Finding | null {
  if (!product || product.growth_percent === null) return null
  const growth = formatPercent(product.growth_percent)
  return {
    id: 'growing_product',
    subject: product.id,
    icon: 'package-2',
    title: 'Produk Berkembang',
    fact: `Penjualan ${product.name} naik ${growth} dibanding periode sebelumnya.`,
    linkLabel: 'Lihat Rekomendasi',
    actionTo: '/product',
    actionLabel: 'Buka Produk',
    evidence: `Terjual naik ${growth}`,
    findingTitle: 'Analisis Tren',
    findingBody: `${product.name} terjual ${formatNumber(product.sold)}, sebelumnya ${formatNumber(product.previous_sold)}. Pendapatannya ${formatRupiahWithPrefix(product.revenue)}, sebelumnya ${formatRupiahWithPrefix(product.previous_revenue)}.`,
    reasonTitle: 'Yang Perlu Dijaga',
    suggestion: 'Pastikan stoknya cukup.',
    reason: 'Permintaan yang naik cepat bisa membuat stok habis lebih cepat dari biasanya, terutama di jam ramai.',
    steps: [
      `Cek stok ${product.name} dan bahannya untuk beberapa hari ke depan`,
      'Tampilkan produk ini di urutan yang mudah dilihat pembeli',
      'Lihat lagi penjualannya minggu depan',
    ],
  }
}

function quietHours({ quiet_hours: quiet }: DashboardData): Finding | null {
  if (!quiet) return null
  const range = `${formatHour(quiet.from)}–${formatHour(quiet.to)}`
  const below = formatPercent(quiet.below_peak_percent)
  return {
    ...CREATE_PROMO,
    id: 'quiet_hours',
    subject: `${quiet.from}-${quiet.to}`,
    icon: 'clock-3',
    title: 'Optimalkan Jam Sepi',
    fact: `Pukul ${range} rata-rata ${below} lebih sepi dari jam puncak.`,
    linkLabel: 'Lihat Rekomendasi',
    evidence: `${below} di bawah jam puncak`,
    findingTitle: 'Pola Transaksi',
    findingBody: `Pukul ${range} hanya ada ${formatNumber(quiet.count)} transaksi dalam 3 jam, sedangkan pukul ${formatHour(quiet.peak_hour)} saja ada ${formatNumber(quiet.peak_count)} transaksi.`,
    reasonTitle: 'Ide Promo',
    suggestion: 'Promo di jam ini bisa menarik pembeli.',
    reason: 'Potongan harga khusus di jam sepi memindahkan sebagian pembeli dari jam ramai dan menarik pembeli baru, tanpa mengurangi harga di jam puncak.',
    steps: [
      `Buat promo yang hanya berlaku pukul ${range}`,
      'Umumkan promonya di media sosial atau WhatsApp',
      'Bandingkan jumlah transaksi di jam itu setelah 2 minggu',
    ],
  }
}

/**
 * Only what the period's sales actually show, so it can be empty for a new business. The AI's advice is a day old at most;
 * when the figures have moved on to another product or hour since, it no longer fits and the standard advice stays.
 */
export const findOpportunities = (dashboard: DashboardData, advices: OpportunityAdvice[] = []): Opportunity[] =>
  [bundling(dashboard), growingProduct(dashboard), quietHours(dashboard)]
    .filter((item) => item !== null)
    .map((finding) => {
      const advice = advices.find(({ id, subject }) => id === finding.id && subject === finding.subject)
      return { ...finding, ...advice, isAiWritten: Boolean(advice) }
    })
