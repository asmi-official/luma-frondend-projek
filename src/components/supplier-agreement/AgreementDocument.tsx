import { Send } from 'lucide-react'
import { downloadSupplierAgreement, resendSupplierAgreement, type SupplierAgreement } from '../../api/supplierAgreement'
import { getApiErrorMessage } from '../../lib/apiError'
import { supplierAgreementUrl } from '../../lib/publicPaths'
import { formatDateTime } from '../../utils/date'
import DownloadPdfButton from '../document/DownloadPdfButton'
import CopyButton from '../global/CopyButton'
import DocumentRecord from '../global/DocumentRecord'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'
import { useAgreementAction } from './useAgreementAction'

/** Who agreed to it and when, with the document both parties hold */
export function AgreementDocument({ agreement }: { agreement: SupplierAgreement }) {
  const resend = useAgreementAction(resendSupplierAgreement)
  const { status, history, document_sent_at, supplier_contact } = agreement
  const isShared = status !== 'draft' && status !== 'cancelled'
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
      <h3 className="text-sm font-semibold text-[#20242d]">Persetujuan</h3>
      <DocumentRecord
        steps={[
          ...history.map(({ type, by, at }) => ({ label: type === 'proposed' ? 'Diajukan' : 'Minta diubah oleh supplier', by, at })),
          { label: 'Disetujui supplier', by: agreement.approved_by, at: agreement.approved_at },
          { label: status === 'cancelled' ? 'Dibatalkan' : 'Dihentikan', by: agreement.stopped_by, at: agreement.stopped_at },
        ]}
        reason={agreement.stop_reason}
      />
      {isShared && <p className="text-[13px] leading-[1.5] text-[#6a7789]">{document_sent_at ? `Terkirim ke WhatsApp ${supplier_contact}, ${formatDateTime(document_sent_at)}` : 'Belum terkirim. Hubungkan WhatsApp usaha di Metode Pembayaran, atau salin link-nya.'}</p>}
      <DownloadPdfButton label="Unduh PDF" onDownload={() => downloadSupplierAgreement(agreement)} />
      <FormErrorMessage message={resend.isError ? getApiErrorMessage(resend.error, 'Kesepakatan gagal dikirim. Silakan coba lagi.') : null} />
      {isShared && (
        <div className="flex items-center gap-3">
          <PanelButton isOutlined icon={<Send size={18} />} disabled={resend.isPending} onClick={() => resend.mutate(agreement.id)}>
            {resend.isPending ? 'Mengirim...' : document_sent_at ? 'Kirim Ulang' : 'Kirim ke WA'}
          </PanelButton>
          <CopyButton value={supplierAgreementUrl(agreement.id)} label="link kesepakatan untuk supplier" />
        </div>
      )}
    </section>
  )
}
