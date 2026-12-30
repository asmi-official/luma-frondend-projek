import type { DebitNoteDetail } from '../../api/debitNote'
import { formatShortMonthDate } from '../../utils/date'
import InfoNote from '../global/InfoNote'
import { keepsStock } from '../trade-promo/promoText'
import { waitingRepayment } from './debitNoteText'

/** What the claim waits for, in words */
export function NoteStatus({ note }: { note: DebitNoteDetail }) {
  const waiting = waitingRepayment(note)
  const goods = note.promo?.free_product
  const isCounted = !goods || keepsStock(goods)
  if (note.status === 'proposed') return <InfoNote title="Menunggu supplier setuju">Supplier mengecek klaim dan buktinya lewat link di WhatsApp.</InfoNote>
  if (note.status === 'revising' && !note.promo) return <InfoNote title="Dua pilihan">Betulkan isinya lalu kirim lagi, atau batalkan debit note ini.</InfoNote>
  if (note.status === 'revising') return <InfoNote title="Dua pilihan">Selesaikan yang ditanyakan lalu tekan Kirim Lagi, atau keluarkan SO yang bermasalah.</InfoNote>
  if (note.status === 'cancelled') return null
  if (note.status === 'paid') {
    const isGoods = note.payments.some(({ method, status }) => method === 'goods' && status === 'accepted')
    return isGoods ? <InfoNote title={isCounted ? 'Barangnya sudah masuk stok' : 'Barang penggantinya sudah diterima'}>Barang gratis untuk customer tetap dikirim lewat DO, tidak menunggu ganti dari supplier.</InfoNote> : null
  }
  if (waiting?.method === 'goods') return <InfoNote title={`Barang dikirim ${formatShortMonthDate(waiting.sent_on)}`}>Cek setelah barangnya datang. {isCounted ? 'Stok belum bertambah' : 'Klaim belum Lunas'} sebelum kamu menekan Setuju.</InfoNote>
  if (waiting) return <InfoNote title="Bukti dari supplier sudah masuk">Baca buktinya dulu. Debit note baru Lunas setelah kamu menekan Setuju.</InfoNote>
  return <InfoNote title={note.paid_amount > 0 ? 'Baru sebagian yang diganti' : 'Supplier sudah setuju, tetapi belum mengganti'}>Supplier memilih sendiri cara menggantinya lewat link di WhatsApp, lalu kamu cek di sini.</InfoNote>
}
