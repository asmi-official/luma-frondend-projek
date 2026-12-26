import { UtensilsCrossed } from 'lucide-react'
import logo from '../../assets/logo.svg'

/** Where a branch's QR code leads. Shows this notice until customers can see the menu and order here */
export default function CustomerMenu() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#f7f8fc] px-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-white text-[#4e5bd6]">
        <UtensilsCrossed size={26} />
      </span>
      <h1 className="text-xl font-semibold text-[#20242d]">Menu online segera hadir</h1>
      <p className="max-w-[320px] text-sm leading-[1.6] text-[#6a7789]">Untuk sekarang, silakan pesan langsung ke kasir. Terima kasih!</p>
      <img src={logo} alt="Luma" className="mt-6 h-6" />
    </main>
  )
}
