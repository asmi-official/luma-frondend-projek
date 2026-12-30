import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import logo from '../../assets/logo.svg'
import FlowDocument from '../beranda/FlowDocument'
import { FLOWS } from '../beranda/flows'
import LogoStar from '../beranda/LogoStar'
import LegalLinks from '../legal/LegalLinks'

type AuthLayoutProps = {
  title?: string
  description?: string
  formTitle: string
  formSubtitle: string
  children: ReactNode
}

// Buying, making, and selling: enough to show Luma is more than a till without crowding the panel
const PANEL_STEPS = FLOWS.both.steps.slice(0, 3)

export default function AuthLayout({
  title = 'Dari beli bahan sampai pelanggan bayar',
  description = 'Belanja, produksi, stok, penjualan, pengiriman, dan promosi usaha Anda ada di satu aplikasi.',
  formTitle,
  formSubtitle,
  children,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen bg-[#fdfeff] p-4 sm:p-6">
      {/* Stretches with the form so the purple card and the form end on the same line */}
      <aside className="hidden min-h-[calc(100vh-48px)] w-[44%] max-w-[640px] shrink-0 flex-col justify-between gap-8 overflow-hidden rounded-2xl bg-[#4752e3] p-9 text-white lg:flex">
        <Link to="/" className="self-start">
          <img src={logo} alt="Luma, ke halaman depan" className="h-9 brightness-0 invert" />
        </Link>
        <div aria-hidden className="relative flex max-w-[420px] flex-col gap-3">
          <span className="absolute top-6 bottom-6 left-[9px] w-px bg-white/40" />
          {PANEL_STEPS.map((step) => (
            <div key={step.menu} className="flex items-center gap-4">
              <LogoStar className="relative size-[19px] shrink-0 text-white" />
              <div className="min-w-0 flex-1">
                <FlowDocument step={step} />
              </div>
            </div>
          ))}
        </div>
        <div className="flex max-w-[460px] flex-col gap-3">
          <h1 className="text-[34px] leading-[1.15] font-semibold tracking-[-0.02em] text-balance">{title}</h1>
          <p className="text-[15px] leading-[1.6] text-[#dfe2fd]">{description}</p>
        </div>
      </aside>

      <div className="flex min-h-[calc(100vh-48px)] flex-1 items-center justify-center bg-white p-1 sm:p-5">
        <div className="w-full max-w-[511px]">
          <Link to="/" className="mb-8 inline-block lg:hidden">
            <img src={logo} alt="Luma, ke halaman depan" className="h-8" />
          </Link>
          <div className="pb-8">
            <h2 className="text-[28px] font-semibold leading-[1.2] text-[#17213a]">
              {formTitle}
            </h2>
            <p className="mt-2 text-base text-[#7b8499]">{formSubtitle}</p>
          </div>
          {children}
          <LegalLinks className="mt-8 justify-center" />
        </div>
      </div>
    </div>
  )
}
