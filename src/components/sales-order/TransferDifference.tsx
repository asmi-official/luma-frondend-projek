import { formatRupiahWithPrefix } from '../../utils/currency'
import InfoNote from '../global/InfoNote'
import MoneySummary from '../global/MoneySummary'

type TransferDifferenceProps = {
  /** What came in */
  amount: number
  /** What was asked for now */
  due: number
  /** The whole bill that is left, more than `due` while a deposit is asked for */
  remaining: number
  /** The goods are already being made or sent */
  isStarted: boolean
}

/** What happens when the money is not exactly what was billed */
export function TransferDifference({ amount, due, remaining, isStarted }: TransferDifferenceProps) {
  const isShort = amount < due
  return (
    <>
      <p className="flex justify-between gap-4 rounded-xl border border-[#f1d8c5] bg-[#fff4e8] px-4 py-3 text-sm font-semibold text-[#20242d]">
        {isShort ? 'Kurang' : 'Lebih'}
        <span>{formatRupiahWithPrefix(Math.abs(amount - due))}</span>
      </p>
      {amount > due && amount < remaining && <MoneySummary rows={[['Sisa tagihan semula', remaining - due], ['Dipotong kelebihan DP', amount - due]]} total={['Sisa baru', remaining - amount]} />}
      <InfoNote>{explain({ amount, due, remaining, isStarted })}</InfoNote>
    </>
  )
}

function explain({ amount, due, remaining, isStarted }: TransferDifferenceProps) {
  if (amount < due) {
    const effect = isStarted ? 'Sisanya tetap ditagih.' : `Pesanan belum ${due < remaining ? 'mulai' : 'lunas'} dan DO belum bisa dibuat sampai uangnya pas.`
    return `${formatRupiahWithPrefix(amount)} dicatat. ${effect} Customer dikabari lewat WhatsApp.`
  }
  if (amount < remaining) return 'Kelebihannya memotong sisa tagihan, jadi tidak perlu dikembalikan.'
  if (amount === remaining) return 'Uangnya sudah cukup untuk semua tagihan, jadi pesanan langsung lunas.'
  return 'Pesanan jadi lunas. Kelebihannya bukan penjualan, jadi kembalikan ke customer dan unggah buktinya.'
}
