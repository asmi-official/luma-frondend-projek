import type { ReactNode } from 'react'

/** Blue top of the shop pages; the content below slides over its lower edge */
export default function BuyerHeader({ children }: { children: ReactNode }) {
  return (
    <header className="relative overflow-hidden bg-linear-135 from-[#5b68e6] to-[#4350c4] text-white">
      <span className="absolute -top-20 -right-14 size-48 rounded-full bg-white/8" />
      <span className="absolute top-16 right-20 size-28 rounded-full bg-white/8" />
      <div className="relative mx-auto flex w-full max-w-[1120px] items-center justify-between gap-3 px-4 pt-4 pb-14 sm:px-6">{children}</div>
    </header>
  )
}

/** First letters of the first two words, e.g. "Wangi Nusantara" -> "WN" */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')

/** A business shown by its initials, on the header (light) or in a list (colored) */
export function ShopAvatar({ name, isLight = false }: { name: string; isLight?: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex size-11 shrink-0 items-center justify-center rounded-[14px] text-sm font-bold ${
        isLight ? 'bg-white text-[#4350c4]' : 'bg-linear-135 from-[#5b68e6] to-[#4350c4] text-white'
      }`}
    >
      {initials(name)}
    </span>
  )
}
