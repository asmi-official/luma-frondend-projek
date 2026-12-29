import { useEffect, useState } from 'react'
import type { CustomerOrder } from '../../api/customerOrder'
import { QrisTestGuide } from '../kasir/QrisTestGuide'
import { VaDetails } from '../riwayat-transaksi/VaDetails'

const secondsUntil = (time: string) => Math.max(0, Math.round((new Date(time).getTime() - Date.now()) / 1000))
const twoDigits = (value: number) => String(value).padStart(2, '0')

/** How to pay an order that is still waiting: the QR, the account number or the e-wallet app */
export default function OrderPayment({ order }: { order: Pick<CustomerOrder, 'payment' | 'is_test'> }) {
  const { bank, va_number, biller_code, qr_url, pay_url, expires_at } = order.payment
  const isOvo = !qr_url && !pay_url && !va_number

  return (
    <section className="flex flex-col items-center gap-4 rounded-2xl border border-[#f0f1f5] bg-white p-4 sm:p-6">
      {expires_at && <PayBefore time={expires_at} />}
      {pay_url && (
        <a href={pay_url} className="flex h-12 w-full items-center justify-center rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white hover:bg-[#3f4bc0]">
          Buka Aplikasi untuk Bayar
        </a>
      )}
      {qr_url && (
        <>
          <img src={qr_url} alt="QR pembayaran" className="size-[240px] rounded-2xl border border-[#ebedf1] bg-white object-contain" />
          <p className="text-center text-[13px] leading-[1.5] text-[#6a7789]">
            Bayar dari HP ini? Simpan gambar QR-nya (tangkapan layar), lalu unggah di menu scan aplikasi bank atau e-wallet Anda.
          </p>
        </>
      )}
      {bank && va_number && <VaDetails bank={bank} vaNumber={va_number} billerCode={biller_code} />}
      {isOvo && <p className="text-center text-sm leading-[1.5] text-[#20242d]">Tagihannya sudah dikirim. Buka aplikasi OVO sekarang lalu konfirmasi pembayarannya.</p>}
      {order.is_test && qr_url && <QrisTestGuide qrUrl={qr_url} />}
      <p role="status" className="text-center text-xs text-[#6a7789]">Halaman ini berubah otomatis setelah pembayaran diterima.</p>
    </section>
  )
}

function PayBefore({ time }: { time: string }) {
  const [seconds, setSeconds] = useState(() => secondsUntil(time))
  useEffect(() => {
    const timer = setInterval(() => setSeconds(secondsUntil(time)), 1000)
    return () => clearInterval(timer)
  }, [time])

  return (
    <p className="text-sm text-[#6a7789]">
      {seconds > 0 ? (
        <>
          Bayar dalam{' '}
          <span className="font-semibold text-[#d1293d] tabular-nums">
            {seconds >= 3600 && `${Math.floor(seconds / 3600)}:`}
            {twoDigits(Math.floor((seconds % 3600) / 60))}:{twoDigits(seconds % 60)}
          </span>
        </>
      ) : (
        'Waktu bayar habis, mengecek status terakhir...'
      )}
    </p>
  )
}
