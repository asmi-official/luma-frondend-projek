import type { Feedback, FeedbackStatus, FeedbackType } from '../../api/feedback'
import type { Attachment } from '../../utils/attachment'
import { menuTitle } from '../../lib/menuAccess'

// the data shapes live with the API; this file keeps the page's labels, options and formatters
export type { Feedback, FeedbackDetail, FeedbackStatus, FeedbackStatusHistory, FeedbackType } from '../../api/feedback'

export type FeedbackFormValues = {
  type: FeedbackType | null
  title: string
  module: string
  details: string
  attachment: Attachment | null
}

export const FEEDBACK_TYPES: Record<FeedbackType, { label: string; description: string }> = {
  bug: { label: 'Bug', description: 'Sebuah fitur tidak berfungsi sebagaimana mestinya.' },
  technical: { label: 'Kendala Teknis', description: 'Terjadi error, halaman gagal dimuat, atau proses macet.' },
  feature: { label: 'Permintaan Fitur', description: 'Ide fitur baru atau peningkatan untuk LUMA.' },
  other: { label: 'Masukan Lainnya', description: 'Masukan umum untuk meningkatkan pengalaman menggunakan LUMA.' },
}

export const FEEDBACK_STATUS_LABELS: Record<FeedbackStatus, string> = {
  submitted: 'Diajukan',
  reviewing: 'Ditinjau',
  in_progress: 'Diproses',
  resolved: 'Selesai',
  rejected: 'Tidak Dilanjutkan',
}

/** Order a report normally moves through; "rejected" can replace any step after "reviewing" */
export const FEEDBACK_FLOW: FeedbackStatus[] = ['submitted', 'reviewing', 'in_progress', 'resolved']

export const FEEDBACK_MODULES = [
  'Dashboard',
  'Kasir / POS',
  'Riwayat Transaksi',
  'Produk',
  menuTitle('Inventory'),
  'Pengeluaran',
  'Laporan',
  'Karyawan',
  'Cabang',
  'Data Master',
  'Pemasaran',
  'Umum / Tidak Diketahui',
]

/** The attachment stored with a report, or null when it has none */
export function feedbackAttachment(feedback: Feedback): Attachment | null {
  if (!feedback.attachment_url) return null
  return {
    name: feedback.attachment_name ?? 'lampiran',
    mimeType: feedback.attachment_type ?? 'application/octet-stream',
    size: feedback.attachment_size,
    url: feedback.attachment_url,
  }
}

/** "30 Okt 2026" */
export const formatFeedbackDate = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

/** "10.42" */
export const formatFeedbackTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
