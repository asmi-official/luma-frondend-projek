import { Ban, CircleCheck, CircleX, ClipboardCheck, Clock, FileSearch, Truck, type LucideIcon } from 'lucide-react'
import type { SalesInvoice } from '../../api/salesInvoice'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatShortMonthDate } from '../../utils/date'
import { formatDay, isWaitingForRefund, readyDate } from '../toko/orderStatus'
import { isOverdue } from '../payment-terms/terms'

type Heading = { title: string; description: string; icon: LucideIcon; color: string }

const AMBER = 'text-[#b5650a]'
const GREEN = 'text-[#149042]'
const RED = 'text-[#d1293d]'
const BLUE = 'text-[#4e5bd6]'

/** What the customer should know first: where the order stands, or what they have to do now */
export function headingOf(invoice: SalesInvoice): Heading {
  const { status, reason, branch, sent_at, is_closed } = invoice
  if (status === 'waiting') return { title: 'Menunggu konfirmasi', description: `${branch.name} sedang memeriksa pesanan ini. Belum perlu dibayar.`, icon: Clock, color: AMBER }
  if (status === 'rejected') return { title: 'Pesanan ditolak', description: reason ?? '', icon: CircleX, color: RED }
  if (status === 'cancelled') return { title: 'Pesanan dibatalkan', description: reason ?? '', icon: Ban, color: RED }
  if (is_closed) return { title: 'Tagihan ditutup', description: `${branch.name} tidak lagi menagih pesanan ini.`, icon: Ban, color: AMBER }
  if (invoice.terms.needs_approval) return approvalHeading(invoice)
  const running = checkingHeading(invoice) ?? (status === 'confirmed' ? unpaidHeading(invoice) : null)
  if (running) return running
  if (status === 'sent') return invoice.remaining > 0 ? debtHeading(invoice) : { title: 'Pesanan selesai', description: `Semua barang diterima ${formatDay(sent_at!)}.`, icon: CircleCheck, color: GREEN }
  return workHeading(invoice)
}

function approvalHeading({ branch, terms }: SalesInvoice): Heading {
  if (terms.change_request) {
    const description = `"${terms.change_request}" sudah kami teruskan. Tunggu kabar dari ${branch.name}. Kalau jadwalnya sudah cocok, Anda tetap bisa menyetujuinya.`
    return { title: 'Permintaan Anda terkirim', description, icon: Clock, color: AMBER }
  }
  const next = terms.payment_term === 'deposit' ? 'Kalau sudah cocok, setujui lalu bayar DP.' : 'Belum ada yang perlu dibayar sekarang.'
  return { title: 'Cek pesanan Anda', description: next, icon: ClipboardCheck, color: BLUE }
}

/** A transfer proof is being checked, or was refused */
function checkingHeading({ transfer, branch }: SalesInvoice): Heading | null {
  if (!transfer) return null
  if (transfer.reject_reason) return { title: 'Bukti transfer belum sesuai', description: transfer.reject_reason, icon: CircleX, color: RED }
  return { title: 'Bukti sedang dicek', description: `Terkirim ${formatDay(transfer.sent_at)}. ${branch.name} akan mencocokkannya dengan uang yang masuk.`, icon: FileSearch, color: AMBER }
}

function unpaidHeading({ transferred, due_now, terms }: SalesInvoice): Heading {
  const isDeposit = terms.payment_term === 'deposit'
  const amount = formatRupiahWithPrefix(due_now)
  if (transferred > 0) return { title: `Kurang ${amount}`, description: `Pesanan dikerjakan setelah ${isDeposit ? 'kekurangan DP-nya' : 'sisanya'} diterima.`, icon: Clock, color: AMBER }
  if (isDeposit) return { title: `Bayar DP ${amount}`, description: 'Pesanan dikerjakan setelah DP diterima.', icon: Clock, color: AMBER }
  return { title: 'Belum dibayar', description: 'Pesanan dikerjakan setelah dibayar penuh.', icon: Clock, color: AMBER }
}

/** Everything was received, only the money is open */
function debtHeading({ remaining, paid_at, terms: { due_date } }: SalesInvoice): Heading {
  const isLate = isOverdue({ paid_at, due_date })
  return { title: `Sisa ${formatRupiahWithPrefix(remaining)}`, description: due_date ? `${isLate ? 'Sudah lewat jatuh tempo' : 'Jatuh tempo'} ${formatShortMonthDate(due_date)}.` : 'Semua barang sudah diterima.', icon: Clock, color: AMBER }
}

function workHeading(invoice: SalesInvoice): Heading {
  const { branch, deliveries, paid_at, terms } = invoice
  if (isWaitingForRefund(invoice)) return { title: 'Menunggu uang kembali', description: `Pesanan ini tidak jadi dikirim. ${branch.name} akan mentransfer uangnya ke rekening Anda.`, icon: Clock, color: AMBER }
  const start = paid_at ? 'Lunas' : terms.payment_term === 'deposit' ? 'DP diterima' : 'Pesanan disetujui'
  if (deliveries.length > 0) return { title: `${start}, sedang dikirim`, description: 'Lihat pengirimannya di bawah.', icon: Truck, color: GREEN }
  if (!paid_at && terms.balance_due === 'before_shipping') return { title: start, description: 'Sedang dikerjakan. Barang dikirim setelah sisanya dibayar.', icon: CircleCheck, color: GREEN }
  const ready = readyDate(invoice)
  return { title: start, description: ready ? `Sedang dikerjakan, perkiraan siap ${formatDay(ready)}.` : 'Pesanan Anda sedang dikerjakan.', icon: CircleCheck, color: GREEN }
}
