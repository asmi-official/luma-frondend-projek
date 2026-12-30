import { Send } from 'lucide-react'
import { downloadDebitNote, resendDebitNote, type DebitNote } from '../../api/debitNote'
import { getApiErrorMessage } from '../../lib/apiError'
import { supplierDebitNoteUrl } from '../../lib/publicPaths'
import { formatDateTime } from '../../utils/date'
import DocumentHolders from '../document/DocumentHolders'
import DownloadPdfButton from '../document/DownloadPdfButton'
import CopyButton from '../global/CopyButton'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'
import { useNoteAction } from './useNoteAction'

/** The debit note itself, which both parties hold */
export function NoteDocument({ note }: { note: DebitNote }) {
  const resend = useNoteAction(resendDebitNote)
  const { document_sent_at, supplier_contact, supplier_name, issued_by } = note
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
      <h3 className="text-sm font-semibold text-[#20242d]">Dokumen debit note</h3>
      <DocumentHolders
        holders={[
          { name: note.company?.company_name ?? 'Kita', note: `Diterbitkan ${issued_by}`, hasDocument: true },
          { name: supplier_name, note: document_sent_at ? `Terkirim ke WhatsApp ${supplier_contact}, ${formatDateTime(document_sent_at)}` : 'Belum terkirim. Hubungkan WhatsApp usaha, atau salin link-nya.', hasDocument: Boolean(document_sent_at) },
        ]}
      />
      <DownloadPdfButton label="Unduh PDF" onDownload={() => downloadDebitNote(note)} />
      <FormErrorMessage message={resend.isError ? getApiErrorMessage(resend.error, 'Debit note gagal dikirim. Silakan coba lagi.') : null} />
      {note.status !== 'cancelled' && (
        <div className="flex items-center gap-3">
          <PanelButton isOutlined icon={<Send size={18} />} disabled={resend.isPending} onClick={() => resend.mutate(note.id)}>
            {resend.isPending ? 'Mengirim...' : document_sent_at ? 'Kirim Ulang' : 'Kirim ke WA'}
          </PanelButton>
          <CopyButton value={supplierDebitNoteUrl(note.id)} label="link klaim untuk supplier" />
        </div>
      )}
    </section>
  )
}
