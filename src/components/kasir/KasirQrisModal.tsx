import { useQuery } from '@tanstack/react-query'
import { useEffect, useEffectEvent, useState } from 'react'
import { cancelQrisPayment, qrisStatusOptions, type QrisPayment } from '../../api/qrisPayment'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ModalShell from '../global/ModalShell'
import { KasirPaymentModalHeader } from './KasirPaymentModalHeader'

type KasirQrisModalProps = {
  payment: QrisPayment
  onBack: () => void
  /** Midtrans received the money */
  onPaid: () => void
}

const formatCountdown = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

const getSecondsLeft = (expiresAt: string) => Math.max(0, Math.round((new Date(expiresAt).getTime() - Date.now()) / 1000))

/**
 * "Bayar via QRIS": the QR made by Midtrans, the amount and how long it can be paid. The order is only paid once
 * Midtrans says so; the cashier cannot confirm it by hand. Mount it with the order id as key.
 */
export function KasirQrisModal({ payment, onBack, onPaid }: KasirQrisModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(() => getSecondsLeft(payment.expires_at))
  const [isClosing, setIsClosing] = useState(false)
  const [closeError, setCloseError] = useState<string | null>(null)
  const { data: status, isFetching, isError, error, refetch } = useQuery(qrisStatusOptions(payment.order_id))
  const isClosed = status === 'closed'
  const isPaid = status === 'paid'

  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft(getSecondsLeft(payment.expires_at)), 1000)
    return () => clearInterval(timer)
  }, [payment.expires_at])

  const finish = useEffectEvent(onPaid)
  useEffect(() => {
    if (isPaid) finish()
  }, [isPaid])

  /** The QR is closed at Midtrans first, so nobody can pay an order that was changed or dropped */
  const goBack = async () => {
    if (isClosed) return onBack()
    setIsClosing(true)
    setCloseError(null)
    try {
      const last = await cancelQrisPayment(payment.order_id)
      if (last === 'closed') onBack()
      else if (last === 'paid') await refetch()
      else setCloseError('QR belum bisa dibatalkan. Coba lagi sebentar.')
    } catch (err) {
      setCloseError(getApiErrorMessage(err, 'QR belum bisa dibatalkan. Periksa koneksi lalu coba lagi.'))
    } finally {
      setIsClosing(false)
    }
  }

  const problem = closeError ?? (isError ? getApiErrorMessage(error, 'Status pembayaran belum bisa dicek. Periksa koneksi internet.') : null)

  return (
    <ModalShell open>
      <KasirPaymentModalHeader
        title="Bayar via QRIS"
        description="Scan QR dengan aplikasi e-wallet atau m-banking"
        onBack={() => void goBack()}
        isDisabled={isClosing || isPaid}
      />

      <div className="flex flex-col items-center gap-4 p-4 sm:p-6">
        <img
          src={payment.qr_url}
          alt="Kode QRIS pembayaran"
          className={`size-[260px] rounded-2xl border border-[#ebedf1] bg-white object-contain ${isClosed ? 'opacity-20' : ''}`}
        />

        <div className="flex w-full items-center justify-between rounded-xl bg-[#f7f8fc] px-4 py-3 leading-[1.4]">
          <div className="flex flex-col">
            <p className="text-xs text-[#8f99a7]">Total Pembayaran</p>
            <p className="text-base font-semibold text-[#4e5bd6]">{formatRupiahWithPrefix(payment.amount)}</p>
          </div>
          <div className="flex flex-col items-end">
            <p className="text-xs text-[#8f99a7]">{isClosed ? 'QR kedaluwarsa' : 'QR berlaku'}</p>
            <p className={`text-base font-semibold ${isClosed || secondsLeft === 0 ? 'text-[#d1293d]' : 'text-[#20242d]'}`}>
              {formatCountdown(isClosed ? 0 : secondsLeft)}
            </p>
          </div>
        </div>

        <p role="status" className="text-center text-xs leading-[18px] text-[#6a7789]">
          {isPaid
            ? 'Pembayaran diterima, menyelesaikan pesanan...'
            : isClosed
              ? 'QR sudah tidak berlaku dan belum dibayar. Kembali lalu tekan Pembayaran untuk membuat QR baru.'
              : 'Menunggu pembayaran. Pesanan selesai otomatis setelah uangnya diterima Midtrans.'}
        </p>
        {problem && !isPaid && (
          <p role="alert" className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs leading-[1.4] text-[#a72131]">
            {problem}
          </p>
        )}
      </div>

      <div className="px-4 pb-6 sm:px-6">
        <button
          type="button"
          onClick={() => (isClosed ? onBack() : void refetch())}
          disabled={isPaid || isClosing || (isFetching && !isClosed)}
          className="flex h-10 w-full items-center justify-center rounded-xl bg-[#4e5bd6] px-4 text-sm leading-[1.4] font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isClosed ? 'Kembali ke Pesanan' : isFetching ? 'Mengecek...' : 'Cek Status Pembayaran'}
        </button>
      </div>
    </ModalShell>
  )
}
