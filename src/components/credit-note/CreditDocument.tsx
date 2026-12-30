import { Send } from 'lucide-react'
import { downloadCreditNote, useResendCreditNote, type CreditNote } from '../../api/creditNote'
import { getApiErrorMessage } from '../../lib/apiError'
import { customerCreditUrl } from '../../lib/publicPaths'
import { formatDateTime } from '../../utils/date'
import DocumentHolders from '../document/DocumentHolders'
import DownloadPdfButton from '../document/DownloadPdfButton'
import CopyButton from '../global/CopyButton'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'

/** The credit note itself, which the business and the customer hold */
export function CreditDocument({ note }: { note: CreditNote }) {
  const resend = useResendCreditNote()
  const { document_sent_at, contact_name, customer_name, issued_by, status } = note
  const isSendable = status !== 'cancelled' && status !== 'review'
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
      <h3 className="text-sm font-semibold text-[#20242d]">Dokumen credit note</h3>
      <DocumentHolders
        holders={[
          { name: note.company?.company_name ?? 'Kita', note: `Diterbitkan ${issued_by}`, hasDocument: true },
          {
            name: customer_name,
            note: status === 'review' ? 'Terkirim setelah Owner mengizinkan.' : document_sent_at ? `Terkirim ke WhatsApp ${contact_name}, ${formatDateTime(document_sent_at)}` : 'Belum terkirim. Hubungkan WhatsApp usaha, atau salin link-nya.',
            hasDocument: Boolean(document_sent_at),
          },
        ]}
      />
      <DownloadPdfButton label="Unduh PDF" onDownload={() => downloadCreditNote(note)} />
      <FormErrorMessage message={resend.isError ? getApiErrorMessage(resend.error, 'Credit note gagal dikirim. Silakan coba lagi.') : null} />
      {isSendable && (
        <div className="flex items-center gap-3">
          <PanelButton isOutlined icon={<Send size={18} />} disabled={resend.isPending} onClick={() => resend.mutate(note.id)}>
            {resend.isPending ? 'Mengirim...' : document_sent_at ? 'Kirim Ulang' : 'Kirim ke WA'}
          </PanelButton>
          <CopyButton value={customerCreditUrl(note.id)} label="link credit note untuk customer" />
        </div>
      )}
    </section>
  )
}
