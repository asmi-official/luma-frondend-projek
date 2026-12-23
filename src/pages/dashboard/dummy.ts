/**
 * TEMPORARY dashboard data copied from the Figma design, so the page can be shown before the backend has
 * transaction / analytics APIs. Only the period-dependent texts and the sales chart's time axis follow
 * the chosen period; the figures stay the design's. Replace `getDummyDashboard` with API data later.
 */
import { formatIsoDate, type PeriodSelection } from '../../utils/period'
import { DUMMY_OPPORTUNITIES } from './dummyDetails'
import type { DashboardData, SalesTrend } from './types'

const DAY_NAMES = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Ming']
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

/** A repeatable wave around `base` so every period shows a plausible, stable line */
const wave = (count: number, base: number, seed: number) =>
  Array.from({ length: count }, (_, i) => Math.round(base * (1 + 0.18 * Math.sin(i * 0.9 + seed) + 0.08 * Math.cos(i * 2.3 + seed))))

const dayMonth = (date: Date) => `${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`

function buildSalesTrend(period: PeriodSelection, now: Date): SalesTrend {
  switch (period.key) {
    case 'today': {
      // Hourly while the store is open; the design's numbers for 7 days, spread over one day
      const hours = Array.from({ length: 12 }, (_, i) => 7 + i)
      const values = [180, 420, 610, 560, 820, 1180, 1080, 870, 680, 600, 490, 290].map((v) => v * 1000)
      return {
        title: 'Penjualan Hari Ini',
        subtitle: now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }),
        legend: 'Hari Ini',
        points: hours.map((hour, i) => ({ label: `${String(hour).padStart(2, '0')}.00`, value: values[i] })),
      }
    }
    case '7d':
      return {
        title: 'Tren Penjualan',
        subtitle: '7 hari terakhir',
        legend: '7 Hari Ini',
        points: DAY_NAMES.map((label, i) => ({ label, value: [7_600_000, 8_000_000, 8_300_000, 8_200_000, 8_900_000, 9_600_000, 7_550_000][i] })),
      }
    case '30d':
      return {
        title: 'Tren Penjualan',
        subtitle: '30 hari terakhir',
        legend: '30 Hari',
        points: wave(30, 8_200_000, 1).map((value, i) => ({
          label: dayMonth(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29 + i)),
          value,
        })),
      }
    case '3m':
      return {
        title: 'Tren Penjualan',
        subtitle: '3 bulan terakhir, per minggu',
        legend: '3 Bulan',
        points: wave(13, 56_000_000, 2).map((value, i) => ({
          label: dayMonth(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (12 - i) * 7)),
          value,
        })),
      }
    case '6m':
      return {
        title: 'Tren Penjualan',
        subtitle: '6 bulan terakhir, per bulan',
        legend: '6 Bulan',
        points: wave(6, 240_000_000, 3).map((value, i) => ({
          label: MONTH_NAMES[(now.getMonth() - 5 + i + 12) % 12],
          value,
        })),
      }
    case 'year':
      return {
        title: 'Tren Penjualan',
        subtitle: `Tahun ${now.getFullYear()}, per bulan`,
        legend: 'Tahun Ini',
        points: wave(now.getMonth() + 1, 240_000_000, 4).map((value, i) => ({ label: MONTH_NAMES[i], value })),
      }
    case 'custom': {
      const from = new Date(`${period.from}T00:00:00`)
      const days = Math.max(1, Math.round((new Date(`${period.to}T00:00:00`).getTime() - from.getTime()) / 86_400_000) + 1)
      return {
        title: 'Tren Penjualan',
        subtitle: `${formatIsoDate(period.from ?? '')} – ${formatIsoDate(period.to ?? '')}`,
        legend: 'Rentang',
        points: wave(Math.min(days, 90), 8_200_000, 5).map((value, i) => ({
          label: dayMonth(new Date(from.getFullYear(), from.getMonth(), from.getDate() + i)),
          value,
        })),
      }
    }
  }
}

const PERIOD_TEXTS: Record<PeriodSelection['key'], { phrase: string; short: string; compare: string }> = {
  today: { phrase: 'hari ini', short: 'Hari Ini', compare: 'vs kemarin' },
  '7d': { phrase: '7 hari terakhir', short: '7 Hari', compare: 'vs 7 hari lalu' },
  '30d': { phrase: '30 hari terakhir', short: '30 Hari', compare: 'vs 30 hari lalu' },
  '3m': { phrase: '3 bulan terakhir', short: '3 Bulan', compare: 'vs 3 bulan lalu' },
  '6m': { phrase: '6 bulan terakhir', short: '6 Bulan', compare: 'vs 6 bulan lalu' },
  year: { phrase: 'tahun ini', short: 'Tahun Ini', compare: 'vs tahun lalu' },
  custom: { phrase: '', short: 'Rentang', compare: 'vs periode sebelumnya' },
}

export function getDummyDashboard(period: PeriodSelection, now = new Date()): DashboardData {
  const texts = PERIOD_TEXTS[period.key]
  const isToday = period.key === 'today'

  return {
    periodPhrase:
      period.key === 'custom' ? `${formatIsoDate(period.from ?? '')} – ${formatIsoDate(period.to ?? '')}` : texts.phrase,
    periodShort: texts.short,
    compareLabel: texts.compare,
    kpis: [
      { label: 'Penjualan', value: 'Rp58.150.000', changePercent: 9.3, accentColor: '#8792ff' },
      { label: 'Estimasi Laba', value: 'Rp14.680.000', changePercent: 7.1, accentColor: '#87ffe3' },
      { label: 'Transaksi', value: '891', changePercent: 4.8, accentColor: '#f587ff' },
      { label: 'Rata-rata Transaksi', value: 'Rp8.307.142', changePercent: -2.3, accentColor: '#ffd187' },
    ],
    salesTrend: buildSalesTrend(period, now),
    insight: isToday
      ? {
          headline: 'Penjualan hari ini menunjukkan pertumbuhan positif',
          body: [
            { text: 'Penjualan hari ini naik ' },
            { text: '12,4%', highlight: true },
            { text: ' vs kemarin. Kenaikan terbesar dari ' },
            { text: 'Americano', highlight: true },
            { text: ' dan ' },
            { text: 'Matcha Latte', highlight: true },
            { text: ', puncak transaksi pukul ' },
            { text: '12.00–14.00', highlight: true },
            { text: '.' },
          ],
        }
      : {
          headline: 'Periode ini melampaui performa periode sebelumnya',
          body: [
            { text: 'Penjualan naik ' },
            { text: '9,3%', highlight: true },
            { text: ` ${texts.compare}. Sabtu menjadi hari dengan penjualan tertinggi. Americano dan Matcha Latte mendominasi dengan kontribusi 62% total revenue.` },
          ],
        },
    topProducts: [
      { name: 'Americano', soldCount: 2143, revenue: 53_575_000, changePercent: 14 },
      { name: 'Matcha Latte', soldCount: 1876, revenue: 46_900_000, changePercent: 31 },
      { name: 'Cappucino', soldCount: 1542, revenue: 38_550_000, changePercent: 9 },
    ],
    peakHours: [10, 26, 40, 35, 51, 73, 67, 54, 42, 37, 30, 18].map((value, i) => ({
      label: String(7 + i).padStart(2, '0'),
      value,
    })),
    opportunities: DUMMY_OPPORTUNITIES,
    attention: [
      { kind: 'inventory', title: 'Inventory', description: '3 produk stok menipis', linkLabel: 'Lihat Inventory' },
      { kind: 'sales', title: 'Penjualan', description: `Croissant turun 18% dalam ${texts.phrase || 'periode ini'}`, linkLabel: 'Lihat Produk' },
      { kind: 'reviews', title: 'Ulasan', description: '5 ulasan negatif belum direspons', linkLabel: 'Lihat Pelanggan' },
    ],
    activities: [
      { kind: 'transaction', title: 'Transaksi #TRX-1042', description: 'Rp245.000', timeAgo: '2 menit lalu' },
      { kind: 'expense', title: 'Pengeluaran Baru', description: 'Supplier - Rp1.250.000', timeAgo: '15 menit lalu' },
      { kind: 'stock', title: 'Stock Update', description: 'Susu oat +50 liter', timeAgo: '32 menit lalu' },
    ],
  }
}
