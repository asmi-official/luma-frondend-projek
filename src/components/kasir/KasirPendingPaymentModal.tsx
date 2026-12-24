import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useEffectEvent, useState } from 'react'
import { cancelPayment, paymentStatusOptions, savedTransactionOptions, type QrisCode, type VaNumber } from '../../api/transaction'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Transaction } from '../../pages/riwayat-transaksi/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ModalShell from '../global/ModalShell'
import { KasirPaymentModalHeader } from './KasirPaymentModalHeader'
import { KasirVaDetails } from './KasirVaDetails'

type KasirPendingPaymentModalProps = {
  /** The pending sale */
  transaction: Transaction
  /** What the customer pays it with: one of the two */
  qris?: QrisCode
  va?: VaNumber
  onBack: () => void
  /** Midtrans received the money */
  onPaid: (transaction: Transaction) => void
}

const formatCountdown = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

const getSecondsLeft = (expiresAt: string) => Math.max(0, Math.round((new Date(expiresAt).getTime() - Date.now()) / 1000))

/**
 * "Bayar via QRIS" / "Bayar via Virtual Account": the QR or number made by Midtrans, the amount and how long it can be paid. The order is only paid once
 * Midtrans says so; the cashier cannot confirm it by hand. Mount it with the transaction id as key.
 */
export function KasirPendingPaymentModal({ transaction, qris, va, onBack, onPaid }: KasirPendingPaymentModalProps) {
  const label = va ? 'Nomor VA' : 'QR'
  const expiresAt = (va ?? qris)?.expires_at ?? transaction.date
  const [secondsLeft, setSecondsLeft] = useState(() => getSecondsLeft(expiresAt))
  const [isClosing, setIsClosing] = useState(false)
  const [closeError, setCloseError] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const { data: checked, isFetching, isError, error, refetch } = useQuery(paymentStatusOptions(transaction.id))
  const { data: saved } = useQuery(savedTransactionOptions(transaction.id))
  // Whichever settled first: a paid or closed sale never becomes pending again
  const latest = saved && saved.status !== 'pending' ? saved : checked
  const isClosed = latest?.status === 'cancelled'
  const isPaid = latest?.status === 'paid'

  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft(getSecondsLeft(expiresAt)), 1000)
    return () => clearInterval(timer)
  }, [expiresAt])

  const finish = useEffectEvent(() => latest && onPaid(latest))
  useEffect(() => {
    if (isPaid) finish()
  }, [isPaid])

  /** The QR or number is closed at Midtrans first, so nobody can pay an order that was changed or dropped */
  const goBack = async () => {
    if (isClosed) return onBack()
    setIsClosing(true)
    setCloseError(null)
    try {
      const last = await cancelPayment(transaction.id)
      if (last.status === 'cancelled') onBack()
      else if (last.status === 'paid') queryClient.setQueryData(paymentStatusOptions(transaction.id).queryKey, last)
      else setCloseError(`${label} belum bisa dibatalkan. Coba lagi sebentar.`)
    } catch (err) {
      setCloseError(getApiErrorMessage(err, `${label} belum bisa dibatalkan. Periksa koneksi lalu coba lagi.`))
    } finally {
      setIsClosing(false)
    }
  }

  const problem = closeError ?? (isError ? getApiErrorMessage(error, 'Status pembayaran belum bisa dicek. Periksa koneksi internet.') : null)

  return (
    <ModalShell open>
      <KasirPaymentModalHeader
        title={va ? 'Bayar via Virtual Account' : 'Bayar via QRIS'}
        description={va ? 'Transfer lewat m-banking atau ATM' : 'Scan QR dengan aplikasi e-wallet atau m-banking'}
        onBack={() => void goBack()}
        isDisabled={isClosing || isPaid}
      />

      <div className="flex flex-col items-center gap-4 p-4 sm:p-6">
        {qris && (
          <img
            src={qris.qr_url}
            alt="Kode QRIS pembayaran"
            className={`size-[260px] rounded-2xl border border-[#ebedf1] bg-white object-contain ${isClosed ? 'opacity-20' : ''}`}
          />
        )}
        {va && !isClosed && <KasirVaDetails bank={va.bank} vaNumber={va.va_number} billerCode={va.biller_code} />}

        <div className="flex w-full items-center justify-between rounded-xl bg-[#f7f8fc] px-4 py-3 leading-[1.4]">
          <div className="flex flex-col">
            <p className="text-xs text-[#8f99a7]">Total Pembayaran</p>
            <p className="text-base font-semibold text-[#4e5bd6]">{formatRupiahWithPrefix(transaction.total)}</p>
          </div>
          <div className="flex flex-col items-end">
            <p className="text-xs text-[#8f99a7]">{isClosed ? `${label} kedaluwarsa` : `${label} berlaku`}</p>
            <p className={`text-base font-semibold ${isClosed || secondsLeft === 0 ? 'text-[#d1293d]' : 'text-[#20242d]'}`}>
              {formatCountdown(isClosed ? 0 : secondsLeft)}
            </p>
          </div>
        </div>

        <p role="status" className="text-center text-xs leading-[18px] text-[#6a7789]">
          {isPaid
            ? 'Pembayaran diterima, menyelesaikan pesanan...'
            : isClosed
              ? `${label} sudah tidak berlaku dan belum dibayar. Kembali lalu tekan Pembayaran untuk membuat yang baru.`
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
