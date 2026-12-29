import type { ReactNode } from 'react'

/** Dark see-through layer over a product's photo, for what stops it from being sold; the parent is `relative` */
export default function PhotoOverlay({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 overflow-hidden bg-black/60 p-2 text-center text-xs leading-[1.35] text-white">
      {children}
    </div>
  )
}
