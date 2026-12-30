import { Building2, ChartLine, MessageSquareText, type LucideIcon } from 'lucide-react'

type Feature = { icon: LucideIcon; title: string; description: string }

const FEATURES: Feature[] = [
  { icon: ChartLine, title: 'Dashboard', description: 'Lihat penjualan, estimasi laba, produk terlaris, dan jam paling ramai.' },
  { icon: MessageSquareText, title: 'Chat AI', description: 'Tanya soal usahamu dengan bahasa sehari-hari, dan minta ide promo dari data penjualanmu sendiri.' },
  { icon: Building2, title: 'Cabang dan karyawan', description: 'Kelola banyak cabang dari satu akun, dan tentukan menu yang bisa dibuka tiap karyawan.' },
]

/** What every kind of business gets, whichever side of Luma it uses */
export default function FeatureList() {
  return (
    <ul className="grid gap-x-10 gap-y-8 lg:grid-cols-3">
      {FEATURES.map(({ icon: Icon, title, description }) => (
        <li key={title} className="flex flex-col gap-2">
          <Icon aria-hidden className="size-6 text-[#4752e3]" />
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-[15px] leading-[1.6] text-[#5a6577]">{description}</p>
        </li>
      ))}
    </ul>
  )
}
