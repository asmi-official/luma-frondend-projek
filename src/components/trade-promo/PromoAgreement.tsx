import { Send } from 'lucide-react'
import { downloadPromoLetter, resendTradePromo, type TradePromo } from '../../api/tradePromo'
import { getApiErrorMessage } from '../../lib/apiError'
import { supplierPromoUrl } from '../../lib/publicPaths'
import { formatDateTime } from '../../utils/date'
import DownloadPdfButton from '../document/DownloadPdfButton'
import CopyButton from '../global/CopyButton'
import DocumentRecord from '../global/DocumentRecord'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'
import { usePromoAction } from './usePromoAction'

const HISTORY_LABEL = { proposed: 'Diajukan', change_requested: 'Minta diubah oleh supplier' }

function describeSent({ document_sent_at, supplier_contact }: TradePromo) {
  if (document_sent_at) return `Terkirim ke WhatsApp ${supplier_contact}, ${formatDateTime(document_sent_at)}`
  return 'Belum terkirim. Hubungkan WhatsApp usaha di Metode Pembayaran, atau salin link-nya.'
}

/** Who agreed to it and when, with the letter both parties hold */
export function PromoAgreement({ promo }: { promo: TradePromo }) {
  const resend = usePromoAction(resendTradePromo)
  const isShared = promo.funded_by === 'supplier' && promo.status !== 'draft' && promo.status !== 'cancelled'
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] bg-white p-4">
      <h2 className="text-sm font-semibold text-[#20242d]">Persetujuan</h2>
      <DocumentRecord
        steps={[
          ...promo.history.map(({ type, by, at }) => ({ label: HISTORY_LABEL[type], by, at })),
          { label: promo.funded_by === 'self' ? 'Diizinkan' : 'Disetujui supplier', by: promo.approved_by, at: promo.approved_at },
          { label: promo.status === 'cancelled' ? 'Dibatalkan' : 'Dihentikan', by: promo.stopped_by, at: promo.stopped_at },
        ]}
        reason={promo.stop_reason}
      />
      {isShared && <p className="text-[13px] leading-[1.5] text-[#6a7789]">{describeSent(promo)}</p>}
      <DownloadPdfButton label="Unduh Surat Promo" onDownload={() => downloadPromoLetter(promo)} />
      {isShared && (
        <>
          <FormErrorMessage message={resend.isError ? getApiErrorMessage(resend.error, 'Surat Promo gagal dikirim. Silakan coba lagi.') : null} />
          <div className="flex items-center gap-3">
            <PanelButton isOutlined icon={<Send size={18} />} disabled={resend.isPending} onClick={() => resend.mutate(promo.id)}>
              {resend.isPending ? 'Mengirim...' : promo.document_sent_at ? 'Kirim Ulang' : 'Kirim ke WA'}
            </PanelButton>
            <CopyButton value={supplierPromoUrl(promo.id)} label="link promo untuk supplier" />
          </div>
        </>
      )}
    </section>
  )
}
