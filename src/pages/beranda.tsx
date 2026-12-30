import { Link, Navigate } from 'react-router-dom'
import dashboardImage from '../assets/beranda-dashboard.webp'
import logo from '../assets/logo.svg'
import BusinessFlow from '../components/beranda/BusinessFlow'
import FeatureList from '../components/beranda/FeatureList'
import SocialSteps from '../components/beranda/SocialSteps'
import TwoSides from '../components/beranda/TwoSides'
import LegalLinks from '../components/legal/LegalLinks'
import { getAccessToken } from '../lib/authToken'

const SECTION = 'mx-auto w-full max-w-6xl px-4 sm:px-6'
const HEADING = 'max-w-2xl text-[28px] leading-[1.2] font-semibold tracking-[-0.01em] text-balance sm:text-[38px]'
const INTRO = 'max-w-2xl text-base leading-[1.6] text-[#5a6577] sm:text-lg'
const FOCUS_ON_INDIGO = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
const LINK_ON_INDIGO = `rounded-xl px-5 py-3 font-medium text-white no-underline hover:bg-white/10 ${FOCUS_ON_INDIGO}`
const REGISTER_ON_INDIGO = `rounded-xl bg-white px-6 py-3 font-semibold text-[#343eb8] no-underline hover:bg-[#e9ebfb] ${FOCUS_ON_INDIGO}`

/** Public front page. Whoever is logged in goes straight to work */
export default function Home() {
  if (getAccessToken()) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-screen bg-white text-[#17213a]">
      <div className="bg-[#4752e3] text-white">
        <header className={`${SECTION} flex items-center justify-between py-5`}>
          <img src={logo} alt="Luma" className="h-8 brightness-0 invert" />
          <Link to="/login" className={`-mr-4 sm:-mr-5 ${LINK_ON_INDIGO}`}>
            Masuk
          </Link>
        </header>

        <section className={`${SECTION} flex flex-col gap-10 pt-8 pb-14 sm:gap-14 sm:pt-12 sm:pb-20`}>
          <div className="flex flex-col items-start gap-5">
            <h1 className="max-w-5xl text-[36px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance sm:text-[60px]">
              Dari beli bahan sampai pelanggan bayar, semuanya di Luma
            </h1>
            <p className="max-w-2xl text-lg leading-[1.6] text-[#dfe2fd]">
              ERP dan CRM dalam satu aplikasi. Pakai salah satunya atau keduanya, dari satu toko sampai banyak cabang.
            </p>
            <Link to="/register" className={REGISTER_ON_INDIGO}>
              Daftar
            </Link>
          </div>
          <BusinessFlow />
        </section>
      </div>

      <main className="flex flex-col gap-16 pt-16 sm:gap-24 sm:pt-24">
        <section className={`${SECTION} flex flex-col gap-10`}>
          <div className="flex flex-col gap-3">
            <h2 className={HEADING}>Pakai yang kamu butuhkan dulu</h2>
            <p className={INTRO}>Menunya mengikuti jenis usaha tiap cabang. Kalau usahamu berkembang, jenisnya bisa diubah tanpa pindah aplikasi.</p>
          </div>
          <TwoSides />
        </section>

        <section className={`${SECTION} flex flex-col gap-10`}>
          <h2 className={HEADING}>Satu data untuk seluruh usahamu</h2>
          <FeatureList />
          <figure className="flex flex-col gap-3">
            <img
              src={dashboardImage}
              width={1600}
              height={1117}
              loading="lazy"
              alt="Dashboard Luma berisi penjualan, estimasi laba, produk terlaris, dan jam tersibuk"
              className="h-auto w-full rounded-2xl border border-[#e6e8f0]"
            />
            <figcaption className="text-sm text-[#6a7789]">Dashboard Luma dengan data contoh.</figcaption>
          </figure>
        </section>

        <section className="bg-[#eef0fc] py-14 sm:py-20">
          <div className={`${SECTION} flex flex-col gap-8`}>
            <h2 className={HEADING}>Dari konten sampai tayang</h2>
            <SocialSteps />
          </div>
        </section>
      </main>

      <section className="bg-[#061530] py-14 text-white sm:py-20">
        <div className={`${SECTION} flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between`}>
          <h2 className={HEADING}>Mulai dari satu cabang, tambah yang lain belakangan</h2>
          <Link to="/register" className={REGISTER_ON_INDIGO}>
            Daftar
          </Link>
        </div>
      </section>

      <footer className={`${SECTION} flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between`}>
        <p className="text-[13px] text-[#6a7789]">Luma, aplikasi ERP dan CRM untuk semua jenis usaha</p>
        <LegalLinks />
      </footer>
    </div>
  )
}
