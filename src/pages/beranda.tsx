import { Link, Navigate } from 'react-router-dom'
import dashboardImage from '../assets/beranda-dashboard.webp'
import logo from '../assets/logo.svg'
import FeatureList from '../components/beranda/FeatureList'
import SocialSteps from '../components/beranda/SocialSteps'
import LegalLinks from '../components/legal/LegalLinks'
import { getAccessToken } from '../lib/authToken'

const PRIMARY_LINK = 'rounded-xl bg-[#4e5bd6] px-5 py-3 font-medium text-white no-underline hover:bg-[#3f4bc0]'
const SECTION = 'mx-auto w-full max-w-6xl px-4 sm:px-6'

/** Public front page. Whoever is logged in goes straight to work */
export default function Home() {
  if (getAccessToken()) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-screen bg-white text-[#17213a]">
      <header className={`${SECTION} flex items-center justify-between py-5`}>
        <img src={logo} alt="Luma" className="h-8" />
        <Link to="/login" className="rounded-xl px-4 py-2.5 font-medium text-[#4e5bd6] no-underline hover:bg-[#eef0fc]">
          Masuk
        </Link>
      </header>

      <main className="flex flex-col gap-16 pb-16 sm:gap-24 sm:pb-24">
        <section className={`${SECTION} flex flex-col gap-10 pt-8 sm:pt-14`}>
          <div className="flex max-w-3xl flex-col items-start gap-5">
            <h1 className="text-[34px] leading-[1.15] font-semibold tracking-[-0.02em] sm:text-[52px]">
              Kasir, stok, dan promosi usahamu di satu tempat
            </h1>
            <p className="max-w-2xl text-lg leading-[1.6] text-[#5a6577]">
              Luma mencatat penjualan, menunjukkan apa yang laku, dan membantu menyiapkan konten promosinya. Untuk satu toko sampai banyak cabang.
            </p>
            <Link to="/register" className={PRIMARY_LINK}>
              Daftar
            </Link>
          </div>
          <figure className="flex flex-col gap-3">
            <img
              src={dashboardImage}
              width={1600}
              height={1117}
              alt="Dashboard Luma berisi penjualan, estimasi laba, produk terlaris, dan jam tersibuk"
              className="h-auto w-full rounded-2xl border border-[#e6e8f0]"
            />
            <figcaption className="text-sm text-[#6a7789]">Dashboard Luma dengan data contoh.</figcaption>
          </figure>
        </section>

        <section className={`${SECTION} flex flex-col gap-8`}>
          <h2 className="text-[26px] leading-[1.25] font-semibold sm:text-[32px]">Yang bisa kamu kerjakan di Luma</h2>
          <FeatureList />
        </section>

        <section className="bg-[#eef0fc] py-14 sm:py-20">
          <div className={`${SECTION} flex flex-col gap-8`}>
            <h2 className="text-[26px] leading-[1.25] font-semibold sm:text-[32px]">Dari konten sampai tayang</h2>
            <SocialSteps />
          </div>
        </section>
      </main>

      <footer className="border-t border-[#ebedf1]">
        <div className={`${SECTION} flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between`}>
          <p className="text-[13px] text-[#6a7789]">Luma, aplikasi kasir dan pengelolaan bisnis</p>
          <LegalLinks />
        </div>
      </footer>
    </div>
  )
}
