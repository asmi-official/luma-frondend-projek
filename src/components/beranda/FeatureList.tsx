import { Building2, CalendarClock, ChartLine, MessageSquareText, Package, ShoppingCart, type LucideIcon } from 'lucide-react'

type Feature = { icon: LucideIcon; title: string; description: string }

const FEATURES: Feature[] = [
  { icon: ShoppingCart, title: 'Kasir', description: 'Terima tunai atau nontunai, hitung promo dan pajak, lalu cocokkan uang di laci saat kasir ditutup.' },
  { icon: Package, title: 'Produk dan stok', description: 'Stok produk berkurang saat terjual. Bahan masuk dan pengeluaran tercatat di tempat yang sama.' },
  { icon: Building2, title: 'Cabang dan karyawan', description: 'Kelola banyak cabang dari satu akun, dan tentukan menu yang bisa dibuka tiap karyawan.' },
  { icon: ChartLine, title: 'Laporan', description: 'Lihat penjualan, estimasi laba, produk terlaris, dan jam paling ramai.' },
  { icon: MessageSquareText, title: 'Chat AI', description: 'Tanya soal usahamu dengan bahasa sehari-hari, dan minta ide promo dari data penjualanmu sendiri.' },
  { icon: CalendarClock, title: 'Konten sosial media', description: 'Buat konten, setujui hasilnya, lalu jadwalkan tayang di akun sosial media usahamu.' },
]

export default function FeatureList() {
  return (
    <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {FEATURES.map(({ icon: Icon, title, description }) => (
        <li key={title} className="flex flex-col gap-2">
          <Icon aria-hidden className="size-6 text-[#4e5bd6]" />
          <h3 className="text-lg font-semibold text-[#17213a]">{title}</h3>
          <p className="text-[15px] leading-[1.6] text-[#5a6577]">{description}</p>
        </li>
      ))}
    </ul>
  )
}
