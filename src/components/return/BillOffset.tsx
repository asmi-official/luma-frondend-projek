import { formatRupiahWithPrefix } from '../../utils/currency'
import InfoNote from '../global/InfoNote'
import MoneySummary from '../global/MoneySummary'

/** Money of a return first lowers what is still to be paid; only the rest is transferred */
export function BillOffset({ remaining, refund }: { remaining: number; refund: number }) {
  if (remaining <= 0 || refund <= 0) return null
  const offset = Math.min(remaining, refund)
  return (
    <>
      <MoneySummary rows={[['Sisa tagihan', remaining], ['Potongan return', offset]]} total={['Sisa baru', remaining - offset]} />
      <InfoNote>{refund > offset ? `Tagihannya jadi lunas, dan ${formatRupiahWithPrefix(refund - offset)} selebihnya ditransfer kembali.` : 'Tidak perlu transfer uang, karena tagihannya belum dibayar dan cukup dipotong.'}</InfoNote>
    </>
  )
}
