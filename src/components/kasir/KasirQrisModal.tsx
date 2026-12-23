import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import qrisSample from '../../assets/kasir-dummy/qris-sample.png'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ModalShell from '../global/ModalShell'

/** How long one QR code can be paid */
const QR_VALID_SECONDS = 120

type KasirQrisModalProps = {
  total: number
  onBack: () => void
  onConfirm: () => void
}

const formatCountdown = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

/**
 * "Bayar via QRIS": the QR, the amount, and how long the QR stays valid. Mount it only while open so the countdown restarts.
 * The QR is a sample image until a payment gateway (Midtrans) generates real ones.
 */
export function KasirQrisModal({ total, onBack, onConfirm }: KasirQrisModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(QR_VALID_SECONDS)
  const isExpired = secondsLeft <= 0

  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft((current) => Math.max(0, current - 1)), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <ModalShell open>
      <div className="flex items-center gap-3 border-b border-[#f0f1f5] px-6 pt-6 pb-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke pesanan"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#f7f8fc] text-[#20242d] hover:bg-[#eceef0]"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex flex-col leading-[1.4]">
          <p className="text-base font-semibold text-[#20242d]">Bayar via QRIS</p>
          <p className="text-xs text-[#8f99a7]">Scan QR dengan aplikasi e-wallet</p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 p-6">
        <img
          src={qrisSample}
          alt="Kode QRIS pembayaran"
          className={`size-[220px] rounded-2xl object-cover ${isExpired ? 'opacity-30' : ''}`}
        />

        <div className="flex w-full items-center justify-between rounded-xl bg-[#f7f8fc] px-4 py-3 leading-[1.4]">
          <div className="flex flex-col">
            <p className="text-xs text-[#8f99a7]">Total Pembayaran</p>
            <p className="text-base font-semibold text-[#4e5bd6]">{formatRupiahWithPrefix(total)}</p>
          </div>
          <div className="flex flex-col items-end">
            <p className="text-xs text-[#8f99a7]">{isExpired ? 'QR kedaluwarsa' : 'QR berlaku'}</p>
            <p className={`text-base font-semibold ${isExpired ? 'text-[#d1293d]' : 'text-[#20242d]'}`}>
              {formatCountdown(secondsLeft)}
            </p>
          </div>
        </div>

        <p className="text-center text-xs leading-[18px] text-[#a6a7ab]">
          {isExpired
            ? 'QR sudah tidak berlaku. Kembali lalu tekan Pembayaran lagi untuk membuat QR baru.'
            : 'Setelah pembayaran berhasil, klik tombol di bawah untuk konfirmasi'}
        </p>
      </div>

      <div className="px-6 pb-6">
        <button
          type="button"
          onClick={onConfirm}
          disabled={isExpired}
          className="flex h-9 w-full items-center justify-center rounded-xl bg-[#4e5bd6] px-4 text-sm leading-[1.4] font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:cursor-not-allowed disabled:opacity-60"
        >
          Konfirmasi Pembayaran Diterima
        </button>
      </div>
    </ModalShell>
  )
}
